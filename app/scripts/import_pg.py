#!/usr/bin/env python3
"""
Devinity Archive — Streaming MySQL .sql -> PostgreSQL 18 Importer

Reads directly from:
  - Old/Devinity Database.zip (23 .sql files, ~860 MiB uncompressed, ~19.7M rows)
  - Old/devinity_serverstats.sql (12,174 PHP-serialized snapshots)
  - Old/devinity_propstats.sql   (73 PHP-serialized snapshots)
  - Old/songRequests_*.sql       (4 files)

Uses `psql` subprocesses for `COPY ... FROM STDIN` (zero extra Python dependencies!).
Supports `--dry-run` to parse & validate every single row and PHP-serialized blob
without touching PostgreSQL.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, BinaryIO, Iterator, TextIO

STEAM_ID64_BASE = 76561197960265728
STEAM_ID32_RE = re.compile(r"^STEAM_[0-5]:([01]):(\d+)$")

MYSQL_UNESCAPE = {
    "0": "\0",
    "'": "'",
    '"': '"',
    "b": "\b",
    "n": "\n",
    "r": "\r",
    "t": "\t",
    "Z": "\x1a",
    "\\": "\\",
    "%": "%",
    "_": "_",
}


def steam32_to_64(steamid: str | None) -> str | None:
    if not steamid:
        return None
    m = STEAM_ID32_RE.match(steamid.strip())
    if not m:
        return None
    y = int(m.group(1))
    z = int(m.group(2))
    return str(STEAM_ID64_BASE + z * 2 + y)


def clean_steamid(raw: str | None) -> str:
    if raw is None:
        return ""
    return raw.replace("\r", "").replace("\n", "").strip()


def clean_timestamp(raw: str | None) -> str | None:
    if not raw:
        return None
    s = raw.strip()
    if not s or s.startswith("0000-00-00"):
        return None
    return s


def is_epoch_sentinel(ts: str | None) -> bool:
    if not ts:
        return False
    return ts.startswith("1969-12-31") or ts.startswith("1970-01-01")


def unix_to_ts(val: int) -> str | None:
    if not val or val <= 0:
        return None
    try:
        return datetime.fromtimestamp(val, tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    except (OSError, OverflowError, ValueError):
        return None


def parse_anticheat_reason(reason: str) -> str:
    parts = reason.split(": ", 2)
    if len(parts) >= 3:
        return f"Cheat: {parts[2]}"
    if len(parts) == 2:
        return f"Cheat: {parts[1]}"
    return reason


def safe_int(val: Any, default: int | None = None) -> int | None:
    if val is None or val == "":
        return default
    try:
        return int(float(val))
    except (ValueError, TypeError):
        return default


def safe_float(val: Any, default: float | None = None) -> float | None:
    if val is None or val == "":
        return default
    try:
        return float(val)
    except (ValueError, TypeError):
        return default


def pg_bool(val: Any) -> str:
    if val is None:
        return "\\N"
    if isinstance(val, bool):
        return "t" if val else "f"
    s = str(val).strip().lower()
    return "t" if s in ("1", "t", "true") else "f"


def pg_escape(val: Any) -> str:
    """Format a Python value for PostgreSQL COPY TEXT format (tab-delimited)."""
    if val is None:
        return "\\N"
    if isinstance(val, bool):
        return "t" if val else "f"
    if isinstance(val, (int, float)):
        return str(val)
    s = str(val)
    # Strip NUL bytes (Postgres text rejects 0x00)
    if "\0" in s:
        s = s.replace("\0", "")
    # Escape backslash, tab, CR, LF
    return s.replace("\\", "\\\\").replace("\t", "\\t").replace("\n", "\\n").replace("\r", "\\r")


def pg_row(values: list[Any]) -> str:
    return "\t".join(pg_escape(v) for v in values) + "\n"


# ---------------------------------------------------------------------------
# Safe recursive-descent PHP serialize() parser (zero eval / code execution)
# ---------------------------------------------------------------------------
class PhpUnserializeError(ValueError):
    pass


def php_unserialize(data: str) -> Any:
    raw = data.encode("utf-8", errors="replace")
    n = len(raw)
    pos = 0

    def read_until(delim: bytes) -> bytes:
        nonlocal pos
        idx = raw.find(delim, pos)
        if idx == -1:
            raise PhpUnserializeError(f"Missing delimiter {delim!r} at {pos}")
        out = raw[pos:idx]
        pos = idx + len(delim)
        return out

    def parse() -> Any:
        nonlocal pos
        if pos >= n:
            raise PhpUnserializeError("Unexpected EOF")
        t = chr(raw[pos])
        pos += 1
        if t == "N":
            if pos >= n or raw[pos : pos + 1] != b";":
                raise PhpUnserializeError(f"Malformed N at {pos}")
            pos += 1
            return None
        if t == "b":
            if raw[pos : pos + 1] != b":":
                raise PhpUnserializeError(f"Malformed b at {pos}")
            pos += 1
            val = read_until(b";")
            return val == b"1"
        if t == "i":
            if raw[pos : pos + 1] != b":":
                raise PhpUnserializeError(f"Malformed i at {pos}")
            pos += 1
            return int(read_until(b";"))
        if t == "d":
            if raw[pos : pos + 1] != b":":
                raise PhpUnserializeError(f"Malformed d at {pos}")
            pos += 1
            val = read_until(b";").decode("ascii", errors="replace")
            if val in ("INF", "+INF"):
                return None
            if val in ("-INF", "NAN"):
                return None
            return float(val)
        if t == "s":
            if raw[pos : pos + 1] != b":":
                raise PhpUnserializeError(f"Malformed s at {pos}")
            pos += 1
            length = int(read_until(b":"))
            if raw[pos : pos + 1] != b'"':
                raise PhpUnserializeError(f"Expected opening quote at {pos}")
            pos += 1
            s_bytes = raw[pos : pos + length]
            if len(s_bytes) != length:
                raise PhpUnserializeError("Truncated string")
            pos += length
            if raw[pos : pos + 2] != b'";':
                raise PhpUnserializeError(f"Expected closing quote+semi at {pos}")
            pos += 2
            return s_bytes.decode("utf-8", errors="replace")
        if t == "a":
            if raw[pos : pos + 1] != b":":
                raise PhpUnserializeError(f"Malformed a at {pos}")
            pos += 1
            count = int(read_until(b":"))
            if raw[pos : pos + 1] != b"{":
                raise PhpUnserializeError(f"Expected '{{' at {pos}")
            pos += 1
            items: list[tuple[Any, Any]] = []
            for _ in range(count):
                k = parse()
                v = parse()
                items.append((k, v))
            if raw[pos : pos + 1] != b"}":
                raise PhpUnserializeError(f"Expected '}}' at {pos}")
            pos += 1
            # Return list if keys are consecutive ints 0..count-1
            if items and all(isinstance(k, int) and k == i for i, (k, _) in enumerate(items)):
                return [v for _, v in items]
            return {str(k): v for k, v in items}
        raise PhpUnserializeError(f"Unsupported PHP type tag {t!r} at {pos - 1}")

    return parse()


# ---------------------------------------------------------------------------
# Streaming MySQL INSERT ... VALUES (...) parser
# ---------------------------------------------------------------------------
def iter_sql_rows(stream: TextIO) -> Iterator[list[str | None]]:
    """
    Stream tuples from phpMyAdmin / mysqldump INSERT INTO ... VALUES (...), (...); lines.
    Handles multi-line strings, backslash escapes, doubled quotes, NULL, and 0x... hex blobs.
    """
    in_insert = False
    buf = ""
    pos = 0

    def ensure_more() -> bool:
        nonlocal buf
        line = stream.readline()
        if not line:
            return False
        buf += line
        return True

    while True:
        if not in_insert:
            line = stream.readline()
            if not line:
                return
            stripped = line.lstrip()
            if stripped.startswith("INSERT INTO "):
                idx = stripped.find("VALUES")
                if idx != -1:
                    buf = stripped[idx + 6 :]
                    pos = 0
                    in_insert = True
                else:
                    # VALUES might be on the next line
                    buf = stripped
                    while "VALUES" not in buf:
                        nxt = stream.readline()
                        if not nxt:
                            return
                        buf += nxt
                    buf = buf[buf.find("VALUES") + 6 :]
                    pos = 0
                    in_insert = True
            continue

        # Skip whitespace / commas between tuples
        while True:
            n = len(buf)
            while pos < n and buf[pos] in " \t\r\n,":
                pos += 1
            if pos < n:
                break
            buf = ""
            pos = 0
            if not ensure_more():
                return

        ch = buf[pos]
        if ch == ";":
            in_insert = False
            buf = ""
            pos = 0
            continue
        if ch != "(":
            # Unexpected token; bail out of this INSERT statement
            in_insert = False
            buf = ""
            pos = 0
            continue

        pos += 1  # consume '('
        row: list[str | None] = []
        while True:
            # Skip leading spaces
            while True:
                n = len(buf)
                while pos < n and buf[pos] in " \t\r\n":
                    pos += 1
                if pos < n:
                    break
                buf = ""
                pos = 0
                if not ensure_more():
                    return

            c = buf[pos]
            if c == "'":
                pos += 1
                chars: list[str] = []
                while True:
                    if pos >= len(buf):
                        buf = ""
                        pos = 0
                        if not ensure_more():
                            return
                    c2 = buf[pos]
                    if c2 == "\\":
                        pos += 1
                        if pos >= len(buf):
                            buf = ""
                            pos = 0
                            if not ensure_more():
                                return
                        esc = buf[pos]
                        chars.append(MYSQL_UNESCAPE.get(esc, esc))
                        pos += 1
                    elif c2 == "'":
                        pos += 1
                        # Doubled quote '' escape inside SQL string
                        if pos >= len(buf):
                            nxt = stream.readline()
                            if nxt:
                                buf = nxt
                                pos = 0
                            else:
                                break
                        if pos < len(buf) and buf[pos] == "'":
                            chars.append("'")
                            pos += 1
                        else:
                            break
                    else:
                        # Fast scan to next quote or backslash
                        start = pos
                        n = len(buf)
                        while pos < n and buf[pos] not in "'\\":
                            pos += 1
                        chars.append(buf[start:pos])
                row.append("".join(chars))
            elif c == ")":
                # Empty tuple guard (rare)
                pos += 1
                yield row
                break
            else:
                # Unquoted literal: number, NULL, or 0x... hex blob
                start = pos
                while True:
                    n = len(buf)
                    while pos < n and buf[pos] not in ",)":
                        pos += 1
                    if pos < n:
                        break
                    # Need more buffer for literal
                    tail = buf[start:]
                    buf = ""
                    pos = 0
                    if not ensure_more():
                        buf = tail
                        pos = len(buf)
                        start = 0
                        break
                    buf = tail + buf
                    start = 0
                    pos = len(tail)
                token = buf[start:pos].strip()
                if token == "NULL":
                    row.append(None)
                elif token.startswith("0x") or token.startswith("0X"):
                    try:
                        row.append(bytes.fromhex(token[2:]).decode("utf-8", errors="replace"))
                    except ValueError:
                        row.append(token)
                else:
                    row.append(token)

            # Skip whitespace to ',' or ')'
            while True:
                n = len(buf)
                while pos < n and buf[pos] in " \t\r\n":
                    pos += 1
                if pos < n:
                    break
                buf = ""
                pos = 0
                if not ensure_more():
                    return

            sep = buf[pos]
            if sep == ",":
                pos += 1
            elif sep == ")":
                pos += 1
                yield row
                break
            else:
                # Recover cleanly
                pos += 1


# ---------------------------------------------------------------------------
# PostgreSQL runner (auto-uses psycopg v3 if installed, otherwise psql binary)
# ---------------------------------------------------------------------------
class PgRunner:
    def __init__(self, database_url: str, dry_run: bool = False):
        self.database_url = database_url
        self.dry_run = dry_run
        self._psycopg = None
        self._conn = None
        self._psql: str | None = None

        if dry_run:
            return

        try:
            import psycopg  # type: ignore

            self._psycopg = psycopg
            self._conn = psycopg.connect(database_url, autocommit=True)
            print("Using Python driver: psycopg (v3)")
            return
        except ImportError:
            pass

        psql_path = shutil.which("psql")
        if psql_path:
            self._psql = psql_path
            print(f"Using CLI client: {psql_path}")
            return

        raise SystemExit(
            "\nNeither `psycopg` nor `psql` was found on this machine.\n"
            "Easiest fix (no PostgreSQL install needed):\n"
            '  pip install "psycopg[binary]"\n'
            "Then re-run this script.\n"
            "(Alternatively, install PostgreSQL client tools so `psql` is in PATH.)\n"
        )

    def close(self) -> None:
        if self._conn is not None:
            self._conn.close()
            self._conn = None

    def exec_sql(self, sql: str, label: str = "SQL") -> None:
        if self.dry_run:
            return
        if self._conn is not None:
            with self._conn.cursor() as cur:
                cur.execute(sql)
            return
        assert self._psql is not None
        proc = subprocess.run(
            [self._psql, self.database_url, "-v", "ON_ERROR_STOP=1", "-q"],
            input=sql.encode("utf-8"),
            capture_output=True,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"{label} failed:\n{proc.stderr.decode('utf-8', errors='replace')}")

    def exec_file(self, path: Path) -> None:
        if self.dry_run:
            print(f"[dry-run] Would execute {path}")
            return
        if self._conn is not None:
            self.exec_sql(path.read_text(encoding="utf-8"), label=str(path))
            return
        assert self._psql is not None
        proc = subprocess.run(
            [self._psql, self.database_url, "-v", "ON_ERROR_STOP=1", "-q", "-f", str(path)],
            capture_output=True,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"{path} failed:\n{proc.stderr.decode('utf-8', errors='replace')}")

    def vacuum_tables(self, tables: list[str]) -> None:
        if self.dry_run:
            return
        for tbl in tables:
            if self._conn is not None:
                with self._conn.cursor() as cur:
                    cur.execute(f"VACUUM (FREEZE, ANALYZE) {tbl}")
            else:
                assert self._psql is not None
                proc = subprocess.run(
                    [self._psql, self.database_url, "-v", "ON_ERROR_STOP=1", "-q", "-c", f"VACUUM (FREEZE, ANALYZE) {tbl}"],
                    capture_output=True,
                )
                if proc.returncode != 0:
                    raise RuntimeError(f"VACUUM {tbl} failed:\n{proc.stderr.decode('utf-8', errors='replace')}")

    def copy_rows(self, table: str, columns: list[str], rows_iter: Iterator[list[Any]]) -> int:
        if self.dry_run:
            count = 0
            for _ in rows_iter:
                count += 1
            return count

        col_list = ", ".join(columns)
        count = 0
        chunk: list[str] = []
        chunk_bytes = 0
        flush_threshold = 262_144  # 256 KiB batches

        if self._conn is not None:
            with self._conn.cursor() as cur:
                cur.execute("SET synchronous_commit = off")
                with cur.copy(f"COPY {table} ({col_list}) FROM STDIN") as copy:
                    for r in rows_iter:
                        line = pg_row(r)
                        chunk.append(line)
                        chunk_bytes += len(line)
                        count += 1
                        if chunk_bytes >= flush_threshold:
                            copy.write("".join(chunk))
                            chunk.clear()
                            chunk_bytes = 0
                    if chunk:
                        copy.write("".join(chunk))
            return count

        assert self._psql is not None
        proc = subprocess.Popen(
            [self._psql, self.database_url, "-v", "ON_ERROR_STOP=1", "-q"],
            stdin=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        assert proc.stdin is not None
        assert proc.stderr is not None
        try:
            proc.stdin.write(f"SET synchronous_commit = off;\nCOPY {table} ({col_list}) FROM STDIN;\n".encode("utf-8"))
            for r in rows_iter:
                line = pg_row(r)
                chunk.append(line)
                chunk_bytes += len(line)
                count += 1
                if chunk_bytes >= flush_threshold:
                    proc.stdin.write("".join(chunk).encode("utf-8"))
                    chunk.clear()
                    chunk_bytes = 0
            if chunk:
                proc.stdin.write("".join(chunk).encode("utf-8"))
            proc.stdin.write(b"\\.\n")
            proc.stdin.close()
        except BrokenPipeError:
            pass
        stderr = proc.stderr.read().decode("utf-8", errors="replace")
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"COPY into {table} failed (rc={rc}):\n{stderr}")
        return count


# ---------------------------------------------------------------------------
# Transform generators per source file
# ---------------------------------------------------------------------------
def stream_from_zip(zf: zipfile.ZipFile, member: str) -> Iterator[list[str | None]]:
    with zf.open(member, "r") as raw:
        with io.TextIOWrapper(raw, encoding="utf-8", errors="replace", newline="") as txt:
            yield from iter_sql_rows(txt)


def stream_from_file(path: Path) -> Iterator[list[str | None]]:
    with path.open("r", encoding="utf-8", errors="replace", newline="") as txt:
        yield from iter_sql_rows(txt)


def parse_json_or_none(raw: str | None) -> str | None:
    if not raw:
        return None
    try:
        obj = json.loads(raw)
        return json.dumps(obj)
    except (ValueError, TypeError):
        return None


POST_LOAD_INDEXES_AND_SUMMARIES_SQL = r"""
-- ==================== INDEXES ====================
CREATE INDEX idx_playerdata_steamid      ON flood.playerdata (steamid);
CREATE INDEX idx_playerdata_steamid64    ON flood.playerdata (steamid64) WHERE steamid64 IS NOT NULL;
CREATE INDEX idx_playerdata_nick_trgm    ON flood.playerdata USING gin (nick gin_trgm_ops);
CREATE INDEX idx_playerdata_playtime     ON flood.playerdata (playtime DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_cash         ON flood.playerdata (cash DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_plvl         ON flood.playerdata (plvl DESC, exp DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_damage       ON flood.playerdata (damage DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_destroyed    ON flood.playerdata (destroyed DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_achcount     ON flood.playerdata (achcount DESC) WHERE beta = false;
CREATE INDEX idx_playerdata_lastplayed   ON flood.playerdata (lastplayed DESC NULLS LAST) WHERE beta = false;
CREATE INDEX idx_playerdata_viprank      ON flood.playerdata (viprank DESC) WHERE viprank > 0;
CREATE INDEX idx_playerdata_nat          ON flood.playerdata (nationality) WHERE nationality IS NOT NULL;

ALTER TABLE flood.achievements_new ADD PRIMARY KEY (id, achkey);
ALTER TABLE flood.playerweapons    ADD PRIMARY KEY (id, weapon);

CREATE INDEX idx_playertransactions_pid_time ON flood.playertransactions (pid, time DESC);
CREATE INDEX idx_playeractivity_id_start     ON flood.playeractivity (id, start_time DESC);
CREATE INDEX idx_playeractivity_start_brin   ON flood.playeractivity USING brin (start_time);
CREATE INDEX idx_playeractivity_end_desc     ON flood.playeractivity (end_time DESC NULLS LAST);

CREATE INDEX idx_rounds_date        ON flood.rounds (date DESC);
CREATE INDEX idx_rounds_server_id   ON flood.rounds (server, id DESC);
CREATE INDEX idx_rounds_event_id    ON flood.rounds (event, id DESC);
CREATE INDEX idx_rounds_duration    ON flood.rounds (duration DESC NULLS LAST) WHERE finished = true AND server <> 'TEST';

ALTER TABLE flood.rounds_players ADD PRIMARY KEY (round, ply);
CREATE INDEX idx_rounds_players_ply ON flood.rounds_players (ply, round DESC);

ALTER TABLE flood.rounds_props ADD PRIMARY KEY (round, ply, prop);
CREATE INDEX idx_rounds_props_ply_round ON flood.rounds_props (ply, round DESC);
CREATE INDEX idx_rounds_props_prop_round ON flood.rounds_props (prop, round DESC);

ALTER TABLE flood.rounds_weapons ADD PRIMARY KEY (round, ply, weapon);
CREATE INDEX idx_rounds_weapons_ply_round ON flood.rounds_weapons (ply, round DESC);
CREATE INDEX idx_rounds_weapons_weapon    ON flood.rounds_weapons (weapon);

CREATE INDEX idx_bans_ban_ts        ON flood.bans (ban_ts DESC);
CREATE INDEX idx_bans_steamid64     ON flood.bans (steamid64) WHERE steamid64 IS NOT NULL;

CREATE INDEX idx_infractions_perp   ON flood.infractions (perpsteamid, id DESC);
CREATE INDEX idx_infractions_admin  ON flood.infractions (adminsteamid, id DESC);
CREATE INDEX idx_infractions_date   ON flood.infractions (date DESC);
CREATE INDEX idx_infractions_filter ON flood.infractions (removed, cluster, type, id DESC);
CREATE INDEX idx_infractions_reason_trgm ON flood.infractions USING gin (clean_reason gin_trgm_ops);

CREATE INDEX idx_songs_new_title    ON flood.songs_new (title);
CREATE INDEX idx_songs_summer_title ON flood.songs_summer (title);

ALTER TABLE battleroyale.achievements ADD PRIMARY KEY (id, achkey);
ALTER TABLE battleroyale.playeritems  ADD PRIMARY KEY (id, item);

CREATE INDEX idx_br_playerdata_kills     ON battleroyale.playerdata (kills DESC);
CREATE INDEX idx_br_playerdata_roundswon ON battleroyale.playerdata (roundswon DESC);
CREATE INDEX idx_br_playerdata_playtime  ON battleroyale.playerdata (playtime DESC);
CREATE INDEX idx_br_playerdata_kd        ON battleroyale.playerdata (kd DESC) WHERE rounds >= 10;

CREATE INDEX idx_br_cointrans_pid_date ON battleroyale.cointransactions (pid, date DESC);
CREATE INDEX idx_br_kills_killer       ON battleroyale.kills (killer) WHERE killer IS NOT NULL;
CREATE INDEX idx_br_kills_victim       ON battleroyale.kills (victim);
CREATE INDEX idx_br_kills_weapon       ON battleroyale.kills (weapon) WHERE weapon IS NOT NULL;

ALTER TABLE xenforo.xf_user_external_auth ADD PRIMARY KEY (user_id, provider);
CREATE UNIQUE INDEX idx_xf_provider_key ON xenforo.xf_user_external_auth (provider, provider_key);

CREATE INDEX idx_dpl_serverstats_date ON dpl.serverstats_snapshots (snapshot_date);
ALTER TABLE dpl.propstats_entries ADD PRIMARY KEY (snapshot_id, prop_id);
CREATE INDEX idx_dpl_propstats_prop ON dpl.propstats_entries (prop_id, snapshot_id);
CREATE INDEX idx_dpl_sr_ratings_song ON dpl.song_requests_ratings (song_id);
CREATE INDEX idx_dpl_sr_songs_status ON dpl.song_requests_songs (status, id DESC);

-- ==================== PRE-COMPUTED SUMMARIES ====================
TRUNCATE archive.player_token_totals;
INSERT INTO archive.player_token_totals (pid, tokens)
SELECT pid, COALESCE(SUM(amount), 0)::bigint
FROM flood.playertransactions
WHERE type = 'tokens'
GROUP BY pid;

TRUNCATE archive.br_coin_totals;
INSERT INTO archive.br_coin_totals (pid, coins)
SELECT pid, COALESCE(SUM(amount), 0)::bigint
FROM battleroyale.cointransactions
GROUP BY pid;

TRUNCATE archive.activity_monthly;
INSERT INTO archive.activity_monthly (month, server, sessions, unique_players, total_seconds)
SELECT
    date_trunc('month', start_time)::date AS month,
    server,
    COUNT(*)::bigint AS sessions,
    COUNT(DISTINCT id)::bigint AS unique_players,
    COALESCE(SUM(GREATEST(0, EXTRACT(EPOCH FROM (end_time - start_time)))), 0)::bigint AS total_seconds
FROM flood.playeractivity
WHERE end_time IS NOT NULL
GROUP BY 1, 2;
CREATE INDEX idx_activity_monthly_month ON archive.activity_monthly (month);

-- Prop stats summary (lifetime + last 100k rounds_props rows by round id)
TRUNCATE archive.prop_stats_summary;
WITH cutoff AS (
    SELECT COALESCE((SELECT MAX(id) - 25000 FROM flood.rounds), 0) AS min_round
),
lifetime AS (
    SELECT prop, SUM(amount)::bigint AS total_spawned, COUNT(*)::bigint AS total_uses,
           MIN(round) AS first_round, MAX(round) AS last_round
    FROM flood.rounds_props
    GROUP BY prop
),
recent AS (
    SELECT rp.prop, SUM(rp.amount)::bigint AS recent_spawned, COUNT(*)::bigint AS recent_uses
    FROM flood.rounds_props rp, cutoff c
    WHERE rp.round >= c.min_round
    GROUP BY rp.prop
)
INSERT INTO archive.prop_stats_summary (prop_id, total_spawned, total_uses, recent_spawned, recent_uses, first_round, last_round)
SELECT
    cp.id,
    COALESCE(l.total_spawned, 0),
    COALESCE(l.total_uses, 0),
    COALESCE(r.recent_spawned, 0),
    COALESCE(r.recent_uses, 0),
    l.first_round,
    l.last_round
FROM flood.config_props cp
LEFT JOIN lifetime l ON l.prop = cp.id
LEFT JOIN recent r ON r.prop = cp.id;

-- Flood weapon stats summary
TRUNCATE archive.weapon_stats_summary;
INSERT INTO archive.weapon_stats_summary (weapon_id, total_uses, total_shots, total_hits, accuracy)
SELECT
    weapon,
    COUNT(*)::bigint AS total_uses,
    COALESCE(SUM(shots), 0)::bigint AS total_shots,
    COALESCE(SUM(hits), 0)::bigint AS total_hits,
    CASE WHEN SUM(shots) > 0 THEN ROUND((SUM(hits)::numeric / SUM(shots)::numeric) * 100, 2)::real ELSE 0 END AS accuracy
FROM flood.rounds_weapons
GROUP BY weapon;

-- Battle Royale weapon stats summary (using placeholder weapon IDs)
TRUNCATE archive.br_weapon_stats_summary;
INSERT INTO archive.br_weapon_stats_summary (weapon_id, kills, headshots)
SELECT
    weapon,
    COUNT(*)::bigint AS kills,
    COUNT(*) FILTER (WHERE headshot = true)::bigint AS headshots
FROM battleroyale.kills
WHERE weapon IS NOT NULL
GROUP BY weapon;

-- Historical staff table combining current staff, infraction admins, and rounds_players curviprank >= 5
TRUNCATE archive.staff_history;
WITH inf_admins AS (
    SELECT
        adminsteamid AS steamid,
        COUNT(*)::integer AS infraction_count,
        MIN(date) AS first_inf,
        MAX(date) AS last_inf
    FROM flood.infractions
    WHERE adminsteamid LIKE 'STEAM_%'
      AND is_anticheat = false
      AND is_votekick = false
    GROUP BY adminsteamid
),
rp_staff AS (
    SELECT
        ply AS player_id,
        MAX(curviprank)::smallint AS peak_rp_rank,
        MIN(r.date) AS first_rp,
        MAX(r.date) AS last_rp
    FROM flood.rounds_players rp
    JOIN flood.rounds r ON r.id = rp.round
    WHERE rp.curviprank >= 5
    GROUP BY ply
),
combined_ids AS (
    SELECT steamid FROM flood.playerdata WHERE viprank >= 5 AND beta = false
    UNION
    SELECT steamid FROM inf_admins
    UNION
    SELECT pd.steamid FROM rp_staff rs JOIN flood.playerdata pd ON pd.id = rs.player_id
)
INSERT INTO archive.staff_history (steamid, steamid64, player_id, nick, current_viprank, peak_viprank, infraction_count, first_seen, last_seen, nationality)
SELECT DISTINCT ON (c.steamid)
    c.steamid,
    pd.steamid64,
    pd.id,
    COALESCE(NULLIF(pd.nick, ''), c.steamid) AS nick,
    COALESCE(pd.viprank, 0) AS current_viprank,
    GREATEST(COALESCE(pd.viprank, 0), COALESCE(rs.peak_rp_rank, 0))::smallint AS peak_viprank,
    COALESCE(ia.infraction_count, 0) AS infraction_count,
    LEAST(ia.first_inf, rs.first_rp) AS first_seen,
    GREATEST(ia.last_inf, rs.last_rp, pd.lastplayed) AS last_seen,
    pd.nationality
FROM combined_ids c
LEFT JOIN flood.playerdata pd ON pd.steamid = c.steamid AND pd.beta = false
LEFT JOIN inf_admins ia ON ia.steamid = c.steamid
LEFT JOIN rp_staff rs ON rs.player_id = pd.id
WHERE c.steamid LIKE 'STEAM_%'
ORDER BY c.steamid, pd.beta ASC NULLS LAST, pd.id DESC NULLS LAST;

-- Pre-computed player count per round for instant /rounds sorting & min/max filtering
TRUNCATE archive.round_player_counts;
INSERT INTO archive.round_player_counts (round, playercount)
SELECT
    r.id,
    COALESCE(cnt.playercount, 0)::smallint
FROM flood.rounds r
LEFT JOIN (
    SELECT round, COUNT(*)::smallint AS playercount
    FROM flood.rounds_players
    GROUP BY round
) cnt ON cnt.round = r.id;
CREATE INDEX idx_round_player_counts_desc ON archive.round_player_counts (playercount DESC, round DESC);
CREATE INDEX idx_round_player_counts_asc  ON archive.round_player_counts (playercount ASC, round DESC);

-- Server stats summary JSON blobs
TRUNCATE archive.server_stats_summary;
INSERT INTO archive.server_stats_summary (key, value)
VALUES
('overview', (
    SELECT jsonb_build_object(
        'totalPlayers', (SELECT COUNT(*) FROM flood.playerdata WHERE beta = false),
        'brPlayers', (SELECT COUNT(*) FROM battleroyale.playerdata),
        'totalRounds', (SELECT COUNT(*) FROM flood.rounds WHERE server <> 'TEST'),
        'allRounds', (SELECT COUNT(*) FROM flood.rounds),
        'totalPlaytimeSec', (SELECT COALESCE(SUM(playtime), 0) FROM flood.playerdata WHERE beta = false),
        'totalCash', (SELECT COALESCE(SUM(cash), 0) FROM flood.playerdata WHERE beta = false),
        'avgCash', (SELECT ROUND(AVG(cash)) FROM flood.playerdata WHERE beta = false),
        'totalTokens', (SELECT COALESCE(SUM(tokens), 0) FROM archive.player_token_totals),
        'totalDamage', (SELECT COALESCE(SUM(damage), 0) FROM flood.playerdata WHERE beta = false),
        'totalDestroyed', (SELECT COALESCE(SUM(destroyed), 0) FROM flood.playerdata WHERE beta = false),
        'totalPropsUsed', (SELECT COALESCE(SUM(amount), 0) FROM flood.rounds_props),
        'totalShotsFired', (SELECT COALESCE(SUM(shots), 0) FROM flood.rounds_weapons),
        'totalSessions', (SELECT COUNT(*) FROM flood.playeractivity),
        'totalInfractions', (SELECT COUNT(*) FROM flood.infractions WHERE removed = false),
        'totalBans', (SELECT COUNT(*) FROM flood.bans),
        'totalBrKills', (SELECT COUNT(*) FROM battleroyale.kills),
        'totalBrCoins', (SELECT COALESCE(SUM(coins), 0) FROM archive.br_coin_totals),
        'avgRoundDuration', (SELECT ROUND(AVG(duration)::numeric, 1) FROM flood.rounds WHERE server <> 'TEST' AND duration IS NOT NULL),
        'avgAchievements', (SELECT ROUND(AVG(achcount)::numeric, 2) FROM flood.playerdata WHERE beta = false),
        'playersLast24h', (SELECT COUNT(*) FROM flood.playerdata WHERE beta = false AND lastplayed >= TIMESTAMP '2024-10-18 19:03:00' - INTERVAL '1 day'),
        'playersLast7d', (SELECT COUNT(*) FROM flood.playerdata WHERE beta = false AND lastplayed >= TIMESTAMP '2024-10-18 19:03:00' - INTERVAL '7 days'),
        'playersLast30d', (SELECT COUNT(*) FROM flood.playerdata WHERE beta = false AND lastplayed >= TIMESTAMP '2024-10-18 19:03:00' - INTERVAL '30 days'),
        'playersLastYear', (SELECT COUNT(*) FROM flood.playerdata WHERE beta = false AND lastplayed >= TIMESTAMP '2024-10-18 19:03:00' - INTERVAL '1 year'),
        'totalSongs', (SELECT COUNT(*) FROM flood.songs_new WHERE removed = false),
        'totalSummerSongs', (SELECT COUNT(*) FROM flood.songs_summer WHERE removed = false),
        'totalSongRequests', (SELECT COUNT(*) FROM dpl.song_requests_songs),
        'serverStatsSnapshots', (SELECT COUNT(*) FROM dpl.serverstats_snapshots),
        'propStatsSnapshots', (SELECT COUNT(*) FROM dpl.propstats_snapshots)
    )
)),
('roundServers', (
    SELECT COALESCE(jsonb_agg(jsonb_build_object('label', server, 'value', cnt) ORDER BY cnt DESC), '[]'::jsonb)
    FROM (SELECT server, COUNT(*)::bigint AS cnt FROM flood.rounds GROUP BY server) t
)),
('roundEvents', (
    SELECT COALESCE(jsonb_agg(jsonb_build_object('label', COALESCE(event, 'normal'), 'value', cnt) ORDER BY cnt DESC), '[]'::jsonb)
    FROM (SELECT event, COUNT(*)::bigint AS cnt FROM flood.rounds WHERE server <> 'TEST' AND event IS NOT NULL GROUP BY event) t
)),
('roundDurations', (
    SELECT jsonb_build_array(
        jsonb_build_object('label', '0–1m', 'value', COUNT(*) FILTER (WHERE duration BETWEEN 1 AND 60)),
        jsonb_build_object('label', '1–2m', 'value', COUNT(*) FILTER (WHERE duration BETWEEN 61 AND 120)),
        jsonb_build_object('label', '2–3m', 'value', COUNT(*) FILTER (WHERE duration BETWEEN 121 AND 180)),
        jsonb_build_object('label', '3–4m', 'value', COUNT(*) FILTER (WHERE duration BETWEEN 181 AND 240)),
        jsonb_build_object('label', '4–5m', 'value', COUNT(*) FILTER (WHERE duration BETWEEN 241 AND 300)),
        jsonb_build_object('label', '5m+',  'value', COUNT(*) FILTER (WHERE duration >= 301))
    )
    FROM flood.rounds WHERE server <> 'TEST' AND duration IS NOT NULL
)),
('cashDistribution', (
    SELECT jsonb_build_array(
        jsonb_build_object('label', '$1M+',      'value', COUNT(*) FILTER (WHERE cash >= 1000000)),
        jsonb_build_object('label', '$500k–1M',  'value', COUNT(*) FILTER (WHERE cash >= 500000 AND cash < 1000000)),
        jsonb_build_object('label', '$100k–500k','value', COUNT(*) FILTER (WHERE cash >= 100000 AND cash < 500000)),
        jsonb_build_object('label', '$50k–100k', 'value', COUNT(*) FILTER (WHERE cash >= 50000 AND cash < 100000)),
        jsonb_build_object('label', '$10k–50k',  'value', COUNT(*) FILTER (WHERE cash >= 10000 AND cash < 50000)),
        jsonb_build_object('label', '< $10k',    'value', COUNT(*) FILTER (WHERE cash < 10000))
    )
    FROM flood.playerdata WHERE beta = false
)),
('achievementDistribution', (
    SELECT jsonb_build_array(
        jsonb_build_object('label', '73 (All)', 'value', COUNT(*) FILTER (WHERE achcount >= 73)),
        jsonb_build_object('label', '60–72',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 60 AND 72)),
        jsonb_build_object('label', '50–59',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 50 AND 59)),
        jsonb_build_object('label', '40–49',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 40 AND 49)),
        jsonb_build_object('label', '30–39',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 30 AND 39)),
        jsonb_build_object('label', '20–29',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 20 AND 29)),
        jsonb_build_object('label', '10–19',    'value', COUNT(*) FILTER (WHERE achcount BETWEEN 10 AND 19)),
        jsonb_build_object('label', '0–9',      'value', COUNT(*) FILTER (WHERE achcount < 10))
    )
    FROM flood.playerdata WHERE beta = false
));

-- Disable autovacuum on static archive tables to save VPS resources
-- (VACUUM FREEZE runs separately outside DO $$ since Postgres forbids VACUUM in functions/transactions)
DO $$
DECLARE
    r record;
BEGIN
    FOR r IN
        SELECT schemaname, tablename
        FROM pg_tables
        WHERE schemaname IN ('flood', 'battleroyale', 'xenforo', 'dpl', 'archive')
    LOOP
        EXECUTE format('ALTER TABLE %I.%I SET (autovacuum_enabled = false)', r.schemaname, r.tablename);
    END LOOP;
END $$;

-- Re-ensure devinity_reader can read everything
DO $$
DECLARE
    s text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'devinity_reader') THEN
        FOREACH s IN ARRAY ARRAY['flood', 'battleroyale', 'xenforo', 'dpl', 'archive'] LOOP
            EXECUTE format('GRANT USAGE ON SCHEMA %I TO devinity_reader', s);
            EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO devinity_reader', s);
        END LOOP;
    END IF;
END $$;
"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Import Devinity MySQL .sql dumps into PostgreSQL 18")
    parser.add_argument("--old-dir", type=Path, default=Path(__file__).resolve().parents[2] / "Old", help="Path to Old/ folder")
    parser.add_argument("--database-url", default=os.environ.get("IMPORT_DATABASE_URL") or os.environ.get("DATABASE_URL"), help="Postgres connection URL (use devinity_importer)")
    parser.add_argument("--dry-run", action="store_true", help="Parse and validate all 29 SQL files without connecting to Postgres")
    args = parser.parse_args()

    if not args.dry_run and not args.database_url:
        print("Error: --database-url (or IMPORT_DATABASE_URL env var) required unless --dry-run is passed.", file=sys.stderr)
        return 1

    old_dir: Path = args.old_dir
    zip_path = old_dir / "Devinity Database.zip"
    schema_sql = Path(__file__).resolve().parent / "sql" / "02_schema.sql"

    if not zip_path.exists():
        print(f"Error: Missing {zip_path}", file=sys.stderr)
        return 1

    pg = PgRunner(args.database_url or "", dry_run=args.dry_run)
    t_start = time.time()
    stats: dict[str, int] = {}
    br_weapon_ids: set[int] = set()
    dpl_ss_skipped = 0
    dpl_ps_skipped = 0

    print(f"=== Devinity Archive Importer ({'DRY RUN' if args.dry_run else 'LIVE IMPORT'}) ===")
    print(f"Source: {old_dir}")
    pg.exec_file(schema_sql)

    def load(label: str, table: str, cols: list[str], gen: Iterator[list[Any]]) -> None:
        t0 = time.time()
        n = pg.copy_rows(table, cols, gen)
        stats[table] = n
        print(f"  {label:<38} {n:>10,} rows  ({time.time() - t0:5.1f}s)")

    with zipfile.ZipFile(zip_path, "r") as zf:
        # 1. flood.playerdata
        def gen_flood_playerdata() -> Iterator[list[Any]]:
            for r in stream_from_zip(zf, "flood/playerdata.sql"):
                sid = clean_steamid(r[1])
                yield [
                    int(r[0]), sid, steam32_to_64(sid), r[2] or "",
                    int(r[3] or 0), int(r[4] or 0), int(r[5] or 0),
                    r[6].strip() if r[6] else None, int(r[7] or 0),
                    int(r[8] or 0), int(r[9] or 0), int(r[10] or 0),
                    int(r[11] or 0), int(r[12] or 0), int(r[13] or 0),
                    clean_timestamp(r[14]), clean_timestamp(r[15]),
                    int(r[16] or 0), int(r[17] or 0), int(r[18] or 0),
                    pg_bool(r[19]), pg_bool(r[20]), int(r[21] or 0),
                    pg_bool(r[22]), pg_bool(r[23]),
                ]

        load("flood/playerdata.sql", "flood.playerdata", [
            "id", "steamid", "steamid64", "nick", "cash", "exp", "playtime", "nationality",
            "viprank", "damage", "destroyed", "cashearned", "roundswon", "roundswon_old",
            "rounds", "lastplayed", "joined", "plvl", "wepvalue", "achcount",
            "forumreward", "groupreward", "postreward", "isbanned", "beta",
        ], gen_flood_playerdata())

        # 2. flood.playerextras
        load("flood/playerextras.sql", "flood.playerextras",
             ["id", "description", "lastwelfare", "lastgift"],
             ([int(r[0]), r[1], clean_timestamp(r[2]), clean_timestamp(r[3])]
              for r in stream_from_zip(zf, "flood/playerextras.sql")))

        # 3. flood.config_props & config_props_old
        for member, tbl in [("flood/config_props.sql", "flood.config_props"),
                            ("flood/config_props_old.sql", "flood.config_props_old")]:
            load(member, tbl, [
                "id", "name", "description", "model", "price", "health", "floatability",
                "pplimit", "buoyancy", "mass", "physmat", "keepupright", "tags", "removed",
                "cat", "sort_order",
            ], ([
                int(r[0]), r[1] or "", r[2], r[3] or "", int(r[4] or 0), int(r[5] or 0),
                int(r[6] or 0), int(r[7] or 0), safe_float(r[8]), safe_int(r[9]), r[10],
                safe_int(r[11]), r[12] or "", pg_bool(r[13]), r[14] or "", int(r[15] or 0),
            ] for r in stream_from_zip(zf, member)))

        # 4. flood.config_weapons_new
        load("flood/config_weapons_new.sql", "flood.config_weapons_new", [
            "id", "class", "name", "iconmdl", "weapon_desc", "price", "viprank", "cat",
            "sort_order", "slotx", "sloty", "tags", "underwater", "rpm", "kickup",
            "kickdown", "kickhorizontal", "spread", "ironspread", "damage", "pvpdamage",
            "pvpknockback", "alwayspvp", "numshots", "clipsize", "range", "ammo", "secammo",
            "removed",
        ], ([
            int(r[0]), r[1] or "", r[2] or "", r[3], r[4], int(r[5] or 0), safe_int(r[6]),
            r[7] or "", int(r[8] or 0), safe_int(r[9]), safe_int(r[10]), r[11] or "",
            pg_bool(r[12]), safe_int(r[13]), safe_float(r[14]), safe_float(r[15]),
            safe_float(r[16]), safe_float(r[17]), safe_float(r[18]), safe_float(r[19]),
            safe_float(r[20]), safe_float(r[21]),
            None if r[22] is None else pg_bool(r[22]),
            safe_int(r[23]), safe_int(r[24]), safe_int(r[25]), safe_int(r[26]),
            safe_int(r[27]), pg_bool(r[28]),
        ] for r in stream_from_zip(zf, "flood/config_weapons_new.sql")))

        # 5. flood.achievements_new
        load("flood/achievements_new.sql", "flood.achievements_new",
             ["id", "achkey", "value"],
             ([int(r[0]), r[1] or "", int(r[2] or 0)]
              for r in stream_from_zip(zf, "flood/achievements_new.sql")))

        # 6. flood.playerweapons
        load("flood/playerweapons.sql", "flood.playerweapons",
             ["id", "weapon", "holstered"],
             ([int(r[0]), int(r[1]), pg_bool(r[2])]
              for r in stream_from_zip(zf, "flood/playerweapons.sql")))

        # 7. flood.playertransactions
        load("flood/playertransactions.sql", "flood.playertransactions",
             ["transid", "pid", "time", "type", "amount", "sum", "comment"],
             ([int(r[0]), int(r[1]), clean_timestamp(r[2]), r[3] or "tokens",
               int(r[4] or 0), int(r[5] or 0), r[6] or ""]
              for r in stream_from_zip(zf, "flood/playertransactions.sql")))

        # 8. flood.playeractivity
        load("flood/playeractivity.sql", "flood.playeractivity",
             ["i", "id", "start_time", "end_time", "server", "endreason"],
             ([int(r[0]), int(r[1]), clean_timestamp(r[2]), clean_timestamp(r[3]),
               r[4] or "", int(r[5] or 0)]
              for r in stream_from_zip(zf, "flood/playeractivity.sql")))

        # 9. flood.rounds
        load("flood/rounds.sql", "flood.rounds",
             ["id", "date", "endtype", "finished", "duration", "event", "server"],
             ([int(r[0]), clean_timestamp(r[1]), r[2], pg_bool(r[3]),
               safe_int(r[4]), r[5], r[6] or ""]
              for r in stream_from_zip(zf, "flood/rounds.sql")))

        # 10. flood.rounds_players
        load("flood/rounds_players.sql", "flood.rounds_players", [
            "round", "ply", "damage", "destroyed", "alivetime", "moneyspent",
            "moneyearned", "health", "teamid", "teamname", "curlvl", "curviprank",
        ], ([
            int(r[0]), int(r[1]), int(r[2] or 0), int(r[3] or 0), int(r[4] or 0),
            int(r[5] or 0), int(r[6] or 0), int(r[7] or 0), safe_int(r[8]), r[9],
            int(r[10] or 0), int(r[11] or 0),
        ] for r in stream_from_zip(zf, "flood/rounds_players.sql")))

        # 11. flood.rounds_props
        load("flood/rounds_props.sql", "flood.rounds_props",
             ["round", "ply", "prop", "amount"],
             ([int(r[0]), int(r[1]), int(r[2]), int(r[3])]
              for r in stream_from_zip(zf, "flood/rounds_props.sql")))

        # 12. flood.rounds_weapons
        load("flood/rounds_weapons.sql", "flood.rounds_weapons",
             ["round", "ply", "weapon", "shots", "hits"],
             ([int(r[0]), int(r[1]), int(r[2]), int(r[3] or 0), int(r[4] or 0)]
              for r in stream_from_zip(zf, "flood/rounds_weapons.sql")))

        # 13. flood.bans
        def gen_bans() -> Iterator[list[Any]]:
            seen: set[str] = set()
            for r in stream_from_zip(zf, "flood/bans.sql"):
                sid = clean_steamid(r[0])
                if sid in seen:
                    continue
                seen.add(sid)
                reason = r[1] or ""
                admin = r[2] or ""
                unban_ts = int(r[3] or 0)
                ban_ts = int(r[4] or 0)
                is_ac = admin == "(Console)" and reason.startswith("!cake Anticheat: ")
                yield [
                    sid, steam32_to_64(sid), reason, admin, unban_ts, ban_ts,
                    unix_to_ts(ban_ts), None if unban_ts == 0 else unix_to_ts(unban_ts),
                    unban_ts == 0, is_ac,
                    "Anti-Cheat" if is_ac else admin,
                    parse_anticheat_reason(reason) if is_ac else reason,
                    r[5], r[6], r[7],
                ]

        load("flood/bans.sql", "flood.bans", [
            "steamid", "steamid64", "reason", "admin", "unban_ts", "ban_ts",
            "banned_at", "unban_at", "is_permanent", "is_anticheat",
            "clean_admin", "clean_reason", "name", "modified_time", "modified_admin",
        ], gen_bans())

        # 14. flood.infractions
        def gen_infractions() -> Iterator[list[Any]]:
            for r in stream_from_zip(zf, "flood/infractions.sql"):
                perp = clean_steamid(r[1])
                raw_unban = clean_timestamp(r[3])
                is_perm = is_epoch_sentinel(raw_unban)
                admin_sid = clean_steamid(r[5])
                admin_nick = r[6] or ""
                reason = r[9] or ""
                is_ac = admin_sid == "(Console)" and reason.startswith("!cake Anticheat: ")
                is_vk = admin_sid == "(Console)" and reason.startswith("Kicked by vote majority")
                if is_ac:
                    admin_sid, admin_nick = "Anti-Cheat", "Anti-Cheat"
                    clean_reason = parse_anticheat_reason(reason)
                elif is_vk:
                    admin_sid, admin_nick = "VoteKick", "VoteKick"
                    clean_reason = reason
                else:
                    clean_reason = reason
                yield [
                    int(r[0]), perp, steam32_to_64(perp), r[2],
                    None if is_perm else raw_unban, is_perm,
                    clean_timestamp(r[4]), admin_sid,
                    steam32_to_64(admin_sid) if admin_sid.startswith("STEAM_") else None,
                    admin_nick, is_ac, is_vk,
                    clean_timestamp(r[7]), r[8] or None,
                    reason, clean_reason, safe_int(r[10]),
                    r[11] or "ban", r[12] or "flood", pg_bool(r[13]),
                ]

        load("flood/infractions.sql", "flood.infractions", [
            "id", "perpsteamid", "perpsteamid64", "perpnick", "unbanat", "is_permanent",
            "date", "adminsteamid", "adminsteamid64", "adminnick", "is_anticheat",
            "is_votekick", "modifieddate", "modifiedby", "reason", "clean_reason",
            "threadid", "type", "cluster", "removed",
        ], gen_infractions())

        # 15. flood.songs_new & songs_summer
        for member, tbl in [("flood/songs_new.sql", "flood.songs_new"),
                            ("flood/songs_summer.sql", "flood.songs_summer")]:
            load(member, tbl, [
                "urlid", "title", "length", "autoplay", "autoplay_phases",
                "autoplay_events", "autoplay_freq", "autoplay_onlyfirst",
                "added", "uploader", "uploader_steam64", "removed",
            ], ([
                r[0] or "", r[1] or "", int(r[2] or 0), pg_bool(r[3]),
                int(r[4] or 0), parse_json_or_none(r[5]), int(r[6] or 1),
                pg_bool(r[7]), clean_timestamp(r[8]) or "2014-12-31 00:00:00",
                clean_steamid(r[9]), steam32_to_64(clean_steamid(r[9])), pg_bool(r[10]),
            ] for r in stream_from_zip(zf, member)))

        # 16. battleroyale.playerdata
        load("battleroyale/playerdata.sql", "battleroyale.playerdata", [
            "id", "exp", "playtime", "lastplayed", "roundswon", "rounds",
            "plvl", "kills", "deaths", "kd", "achcount",
        ], ([
            int(r[0]), int(r[1] or 0), int(r[2] or 0), clean_timestamp(r[3]),
            int(r[4] or 0), int(r[5] or 0), int(r[6] or 0), int(r[7] or 0),
            int(r[8] or 0), float(r[9] or 0), int(r[10] or 0),
        ] for r in stream_from_zip(zf, "battleroyale/playerdata.sql")))

        # 17. battleroyale.achievements
        load("battleroyale/achievements.sql", "battleroyale.achievements",
             ["id", "achkey", "value"],
             ([int(r[0]), r[1] or "", int(r[2] or 0)]
              for r in stream_from_zip(zf, "battleroyale/achievements.sql")))

        # 18. battleroyale.playeritems
        load("battleroyale/playeritems.sql", "battleroyale.playeritems",
             ["id", "item", "equipped", "modifiers", "transaction"],
             ([int(r[0]), r[1] or "", pg_bool(r[2]), r[3], safe_int(r[4])]
              for r in stream_from_zip(zf, "battleroyale/playeritems.sql")))

        # 19. battleroyale.cointransactions
        load("battleroyale/cointransactions.sql", "battleroyale.cointransactions",
             ["transid", "pid", "date", "amount", "type", "comment"],
             ([int(r[0]), int(r[1]), clean_timestamp(r[2]), int(r[3] or 0),
               int(r[4] or 0), r[5] or ""]
              for r in stream_from_zip(zf, "battleroyale/cointransactions.sql")))

        # 20. battleroyale.kills (collect distinct weapon IDs for placeholder config_weapons)
        def gen_br_kills() -> Iterator[list[Any]]:
            for r in stream_from_zip(zf, "battleroyale/kills.sql"):
                wep = safe_int(r[4])
                if wep is not None:
                    br_weapon_ids.add(wep)
                yield [
                    int(r[0]), safe_int(r[1]), int(r[2]), clean_timestamp(r[3]),
                    wep, safe_int(r[5]),
                    None if r[6] is None else pg_bool(r[6]),
                    None if r[7] is None else pg_bool(r[7]),
                    pg_bool(r[8]), pg_bool(r[9]),
                ]

        load("battleroyale/kills.sql", "battleroyale.kills", [
            "id", "killer", "victim", "datetime", "weapon", "distance",
            "headshot", "teamkill", "spherekill", "worldkill",
        ], gen_br_kills())

        # 21. Placeholder battleroyale.config_weapons
        load("battleroyale/config_weapons (seeded)", "battleroyale.config_weapons",
             ["id", "name", "is_placeholder"],
             ([wid, f"Weapon #{wid}", True] for wid in sorted(br_weapon_ids)))

        # 22. xenforo.xf_user_external_auth
        load("xf_user_external_auth.sql", "xenforo.xf_user_external_auth",
             ["user_id", "provider", "provider_key"],
             ([int(r[0]), r[1] or "steam", r[2] or ""]
              for r in stream_from_zip(zf, "xf_user_external_auth.sql")))

    # ==================== DPL SQL FILES ====================
    # 23. dpl.serverstats_snapshots
    ss_path = old_dir / "devinity_serverstats.sql"
    if ss_path.exists():
        def gen_serverstats() -> Iterator[list[Any]]:
            nonlocal dpl_ss_skipped
            for r in stream_from_file(ss_path):
                blob = r[2] or ""
                try:
                    data = php_unserialize(blob)
                except PhpUnserializeError:
                    dpl_ss_skipped += 1
                    continue
                if not isinstance(data, dict):
                    dpl_ss_skipped += 1
                    continue
                pdt = data.get("playerDataTotals") if isinstance(data.get("playerDataTotals"), dict) else {}
                dur = data.get("totalRoundsDurations") if isinstance(data.get("totalRoundsDurations"), dict) else {}
                conn = data.get("totalPlayersConnected") if isinstance(data.get("totalPlayersConnected"), dict) else {}
                cash = data.get("cashData") if isinstance(data.get("cashData"), dict) else {}
                ach = data.get("achData") if isinstance(data.get("achData"), dict) else {}
                yield [
                    int(r[0]), clean_timestamp(r[1]),
                    safe_int(data.get("totalRounds")),
                    safe_float(dur.get("avg")),
                    safe_int(conn.get("day")),
                    safe_int(conn.get("week")),
                    safe_int(conn.get("month")),
                    safe_int(conn.get("year")),
                    safe_int(conn.get("lifetime")),
                    safe_int(pdt.get("playtime")),
                    safe_int(pdt.get("cash")),
                    safe_int(pdt.get("tokens")),
                    safe_int(pdt.get("damage")),
                    safe_int(pdt.get("destroyed")),
                    safe_int(data.get("totalPropsUsed")),
                    safe_int(data.get("totalShotsFired")),
                    safe_float(cash.get("avg")),
                    safe_float(ach.get("avg")),
                    json.dumps(data),
                ]

        load("Old/devinity_serverstats.sql", "dpl.serverstats_snapshots", [
            "id", "snapshot_date", "total_rounds", "avg_round_duration",
            "players_day", "players_week", "players_month", "players_year", "players_lifetime",
            "total_playtime_sec", "total_cash", "total_tokens", "total_damage",
            "total_destroyed", "total_props_used", "total_shots_fired",
            "avg_cash", "avg_ach", "data",
        ], gen_serverstats())
        if dpl_ss_skipped:
            print(f"    (skipped {dpl_ss_skipped} truncated/unparseable serverstats snapshots)")

    # 24. dpl.propstats_snapshots + propstats_entries
    ps_path = old_dir / "devinity_propstats.sql"
    if ps_path.exists():
        ps_snaps: list[list[Any]] = []
        ps_entries: list[list[Any]] = []
        for r in stream_from_file(ps_path):
            sid = int(r[0])
            sdate = clean_timestamp(r[1])
            try:
                data = php_unserialize(r[2] or "")
            except PhpUnserializeError:
                dpl_ps_skipped += 1
                continue
            prop_data = data.get("propData") if isinstance(data, dict) else None
            if not isinstance(prop_data, list):
                dpl_ps_skipped += 1
                continue
            ps_snaps.append([sid, sdate])
            seen_props: set[int] = set()
            for item in prop_data:
                if not isinstance(item, dict):
                    continue
                pid = safe_int(item.get("id"))
                if pid is None or pid in seen_props:
                    continue
                seen_props.add(pid)
                ps_entries.append([
                    sid, pid, str(item.get("name") or f"Prop #{pid}"),
                    safe_int(item.get("spawned"), 0),
                    safe_int(item.get("last_sum")),
                    safe_int(item.get("last_count")),
                    safe_int(item.get("since_sum")),
                    safe_int(item.get("since_count")),
                ])
        load("Old/devinity_propstats.sql (snaps)", "dpl.propstats_snapshots",
             ["id", "snapshot_date"], iter(ps_snaps))
        load("Old/devinity_propstats.sql (entries)", "dpl.propstats_entries",
             ["snapshot_id", "prop_id", "name", "spawned", "last_sum", "last_count", "since_sum", "since_count"],
             iter(ps_entries))
        if dpl_ps_skipped:
            print(f"    (skipped {dpl_ps_skipped} unparseable propstats snapshots)")

    # 25. songRequests_*.sql
    sr_users = old_dir / "songRequests_users.sql"
    if sr_users.exists():
        load("Old/songRequests_users.sql", "dpl.song_requests_users", [
            "id", "xf_id", "xf_name", "steamid", "rank", "restricted", "date_joined", "date_activity",
        ], ([
            int(r[0]), safe_int(r[1]), r[2] or "", r[3] or "",
            int(r[4] or 0), int(r[5] or 0), clean_timestamp(r[6]), clean_timestamp(r[7]),
        ] for r in stream_from_file(sr_users)))

    sr_songs = old_dir / "songRequests_songs.sql"
    if sr_songs.exists():
        load("Old/songRequests_songs.sql", "dpl.song_requests_songs", [
            "id", "user_id", "songtitle", "yt_vid", "status", "date",
            "type_custom", "type_phase", "type_event",
        ], ([
            int(r[0]), int(r[1]), r[2] or "", r[3] or "", r[4] or "request",
            clean_timestamp(r[5]), pg_bool(r[6]), r[7], r[8],
        ] for r in stream_from_file(sr_songs)))

    sr_ratings = old_dir / "songRequests_ratings.sql"
    if sr_ratings.exists():
        load("Old/songRequests_ratings.sql", "dpl.song_requests_ratings", [
            "id", "user_id", "song_id", "value", "date",
        ], ([
            int(r[0]), int(r[1]), int(r[2]), int(r[3] or 0), clean_timestamp(r[4]),
        ] for r in stream_from_file(sr_ratings)))

    sr_logs = old_dir / "songRequests_logs.sql"
    if sr_logs.exists():
        load("Old/songRequests_logs.sql", "dpl.song_requests_logs", [
            "id", "date", "user_id", "msg",
        ], ([
            int(r[0]), clean_timestamp(r[1]), int(r[2]), r[3] or "",
        ] for r in stream_from_file(sr_logs)))

    # ==================== INDEXES + SUMMARIES + VACUUM FREEZE ====================
    if not args.dry_run:
        print("\nBuilding indexes, pre-computed summaries, and running VACUUM FREEZE...")
        t_idx = time.time()
        pg.exec_sql(POST_LOAD_INDEXES_AND_SUMMARIES_SQL, label="indexes+summaries")
        meta_json = json.dumps({
            "snapshotDate": "2024-10-18",
            "dplSnapshotDate": "2024-10-21",
            "importedAt": datetime.now(tz=timezone.utc).isoformat(),
            "tableCounts": stats,
            "skippedServerstats": dpl_ss_skipped,
            "skippedPropstats": dpl_ps_skipped,
        }).replace("'", "''")
        pg.exec_sql(
            f"DELETE FROM archive.meta WHERE key = 'import'; "
            f"INSERT INTO archive.meta (key, value) VALUES ('import', '{meta_json}'::jsonb);",
            label="archive.meta",
        )
        print("Running VACUUM (FREEZE, ANALYZE) on archive tables...")
        vacuum_list = list(stats.keys()) + [
            "archive.meta",
            "archive.player_token_totals",
            "archive.br_coin_totals",
            "archive.server_stats_summary",
            "archive.activity_monthly",
            "archive.prop_stats_summary",
            "archive.weapon_stats_summary",
            "archive.br_weapon_stats_summary",
            "archive.staff_history",
            "archive.round_player_counts",
        ]
        pg.vacuum_tables(vacuum_list)
        pg.close()
        print(f"Indexes & summaries complete in {time.time() - t_idx:.1f}s")

    total = sum(stats.values())
    print(f"\nDone! Total rows processed: {total:,} across {len(stats)} tables in {time.time() - t_start:.1f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
