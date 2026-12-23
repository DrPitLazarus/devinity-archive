-- Creates archive.round_player_counts (~15-20 MB with indexes) so /rounds
-- player-count sorting and min/max filtering use index scans instead of scanning 799k rows.

CREATE TABLE IF NOT EXISTS archive.round_player_counts (
    round integer PRIMARY KEY,
    playercount smallint NOT NULL DEFAULT 0
);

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

CREATE INDEX IF NOT EXISTS idx_round_player_counts_desc
    ON archive.round_player_counts (playercount DESC, round DESC);

CREATE INDEX IF NOT EXISTS idx_round_player_counts_asc
    ON archive.round_player_counts (playercount ASC, round DESC);

ALTER TABLE archive.round_player_counts SET (autovacuum_enabled = false);

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'devinity_reader') THEN
        GRANT SELECT ON archive.round_player_counts TO devinity_reader;
    END IF;
END $$;

VACUUM (FREEZE, ANALYZE) archive.round_player_counts;
