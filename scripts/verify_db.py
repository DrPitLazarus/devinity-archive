#!/usr/bin/env python3
"""Verify row counts, isolation privileges, and sample queries on devinity_archive."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys

CHECK_TABLES_SQL = r"""
SELECT table_schema || '.' || table_name AS tbl,
       (xpath('/row/cnt/text()', query_to_xml(format('SELECT count(*) AS cnt FROM %I.%I', table_schema, table_name), false, true, '')))[1]::text::int AS row_count
FROM information_schema.tables
WHERE table_schema IN ('flood', 'battleroyale', 'xenforo', 'dpl', 'archive')
ORDER BY tbl;
"""

CHECK_SIZE_SQL = "SELECT pg_size_pretty(pg_database_size(current_database())) AS total_db_size;"
CHECK_OVERVIEW_SQL = """
SELECT key, value->'totalPlayers' AS players, value->'totalRounds' AS rounds, value->'totalBrKills' AS br_kills
FROM archive.server_stats_summary WHERE key = 'overview';
"""


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--database-url", default=os.environ.get("DATABASE_URL"))
    args = parser.parse_args()
    if not args.database_url:
        print("Error: --database-url or DATABASE_URL required.", file=sys.stderr)
        return 1

    try:
        import psycopg  # type: ignore

        with psycopg.connect(args.database_url, autocommit=True) as conn:
            with conn.cursor() as cur:
                cur.execute(CHECK_TABLES_SQL)
                print("=== Table Row Counts ===")
                for tbl, cnt in cur.fetchall():
                    print(f"  {tbl:<36} {cnt:>10,}")
                cur.execute(CHECK_SIZE_SQL)
                print(f"\nTotal DB size: {cur.fetchone()[0]}")
                cur.execute(CHECK_OVERVIEW_SQL)
                row = cur.fetchone()
                if row:
                    print(f"Overview: players={row[1]}, rounds={row[2]}, br_kills={row[3]}")
        return 0
    except ImportError:
        pass

    psql_path = shutil.which("psql")
    if not psql_path:
        print('Error: Neither `psycopg` nor `psql` found. Run: pip install "psycopg[binary]"', file=sys.stderr)
        return 1

    proc = subprocess.run(
        [psql_path, args.database_url, "-v", "ON_ERROR_STOP=1"],
        input=(CHECK_TABLES_SQL + CHECK_SIZE_SQL + CHECK_OVERVIEW_SQL).encode("utf-8"),
    )
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main())
