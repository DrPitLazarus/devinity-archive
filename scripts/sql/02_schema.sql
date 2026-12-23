-- Devinity Archive — Schema (loaded by scripts/import_pg.py as devinity_importer)
-- Indexes and archive.* summary tables are created AFTER bulk COPY for speed.

-- ==================== FLOOD ====================
DROP TABLE IF EXISTS flood.rounds_weapons CASCADE;
DROP TABLE IF EXISTS flood.rounds_props CASCADE;
DROP TABLE IF EXISTS flood.rounds_players CASCADE;
DROP TABLE IF EXISTS flood.rounds CASCADE;
DROP TABLE IF EXISTS flood.playerweapons CASCADE;
DROP TABLE IF EXISTS flood.playertransactions CASCADE;
DROP TABLE IF EXISTS flood.playerextras CASCADE;
DROP TABLE IF EXISTS flood.playeractivity CASCADE;
DROP TABLE IF EXISTS flood.achievements_new CASCADE;
DROP TABLE IF EXISTS flood.infractions CASCADE;
DROP TABLE IF EXISTS flood.bans CASCADE;
DROP TABLE IF EXISTS flood.songs_new CASCADE;
DROP TABLE IF EXISTS flood.songs_summer CASCADE;
DROP TABLE IF EXISTS flood.config_weapons_new CASCADE;
DROP TABLE IF EXISTS flood.config_props_old CASCADE;
DROP TABLE IF EXISTS flood.config_props CASCADE;
DROP TABLE IF EXISTS flood.playerdata CASCADE;

CREATE TABLE flood.playerdata (
    id integer PRIMARY KEY,
    steamid text NOT NULL,
    steamid64 text,
    nick text NOT NULL DEFAULT '',
    cash bigint NOT NULL DEFAULT 0,
    exp bigint NOT NULL DEFAULT 0,
    playtime bigint NOT NULL DEFAULT 0,
    nationality text,
    viprank smallint NOT NULL DEFAULT 0,
    damage bigint NOT NULL DEFAULT 0,
    destroyed bigint NOT NULL DEFAULT 0,
    cashearned bigint NOT NULL DEFAULT 0,
    roundswon integer NOT NULL DEFAULT 0,
    roundswon_old integer NOT NULL DEFAULT 0,
    rounds integer NOT NULL DEFAULT 0,
    lastplayed timestamp,
    joined timestamp,
    plvl integer NOT NULL DEFAULT 0,
    wepvalue bigint NOT NULL DEFAULT 0,
    achcount smallint NOT NULL DEFAULT 0,
    forumreward boolean NOT NULL DEFAULT false,
    groupreward boolean NOT NULL DEFAULT false,
    postreward integer NOT NULL DEFAULT 0,
    isbanned boolean NOT NULL DEFAULT false,
    beta boolean NOT NULL DEFAULT false
);

CREATE TABLE flood.playerextras (
    id integer PRIMARY KEY,
    description text,
    lastwelfare timestamp,
    lastgift timestamp
);

CREATE TABLE flood.config_props (
    id smallint PRIMARY KEY,
    name text NOT NULL,
    description text,
    model text NOT NULL,
    price integer NOT NULL,
    health integer NOT NULL DEFAULT 0,
    floatability smallint NOT NULL DEFAULT 0,
    pplimit smallint NOT NULL DEFAULT 0,
    buoyancy real,
    mass integer,
    physmat text,
    keepupright integer,
    tags text NOT NULL DEFAULT '',
    removed boolean NOT NULL DEFAULT false,
    cat text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE flood.config_props_old (
    id smallint PRIMARY KEY,
    name text NOT NULL,
    description text,
    model text NOT NULL,
    price integer NOT NULL,
    health integer NOT NULL DEFAULT 0,
    floatability smallint NOT NULL DEFAULT 0,
    pplimit smallint NOT NULL DEFAULT 0,
    buoyancy real,
    mass integer,
    physmat text,
    keepupright integer,
    tags text NOT NULL DEFAULT '',
    removed boolean NOT NULL DEFAULT false,
    cat text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE flood.config_weapons_new (
    id smallint PRIMARY KEY,
    class text NOT NULL,
    name text NOT NULL,
    iconmdl text,
    weapon_desc text,
    price integer NOT NULL,
    viprank smallint,
    cat text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0,
    slotx smallint,
    sloty smallint,
    tags text NOT NULL DEFAULT '',
    underwater boolean NOT NULL DEFAULT false,
    rpm integer,
    kickup real,
    kickdown real,
    kickhorizontal real,
    spread real,
    ironspread real,
    damage real,
    pvpdamage real,
    pvpknockback real,
    alwayspvp boolean,
    numshots smallint,
    clipsize integer,
    range integer,
    ammo integer,
    secammo integer,
    removed boolean NOT NULL DEFAULT false
);

CREATE TABLE flood.achievements_new (
    id integer NOT NULL,
    achkey text NOT NULL,
    value integer NOT NULL DEFAULT 0
);

CREATE TABLE flood.playerweapons (
    id integer NOT NULL,
    weapon smallint NOT NULL,
    holstered boolean NOT NULL DEFAULT false
);

CREATE TABLE flood.playertransactions (
    transid integer PRIMARY KEY,
    pid integer NOT NULL,
    time timestamp NOT NULL,
    type text NOT NULL,
    amount integer NOT NULL,
    sum bigint NOT NULL,
    comment text NOT NULL DEFAULT ''
);

CREATE TABLE flood.playeractivity (
    i integer PRIMARY KEY,
    id integer NOT NULL,
    start_time timestamp NOT NULL,
    end_time timestamp,
    server text NOT NULL,
    endreason smallint NOT NULL
);

CREATE TABLE flood.rounds (
    id integer PRIMARY KEY,
    date timestamp NOT NULL,
    endtype text,
    finished boolean NOT NULL DEFAULT false,
    duration integer,
    event text,
    server text NOT NULL
);

CREATE TABLE flood.rounds_players (
    round integer NOT NULL,
    ply integer NOT NULL,
    damage integer NOT NULL,
    destroyed integer NOT NULL,
    alivetime integer NOT NULL,
    moneyspent bigint NOT NULL,
    moneyearned bigint NOT NULL,
    health integer NOT NULL,
    teamid integer,
    teamname text,
    curlvl integer NOT NULL,
    curviprank smallint NOT NULL
);

CREATE TABLE flood.rounds_props (
    round integer NOT NULL,
    ply integer NOT NULL,
    prop smallint NOT NULL,
    amount smallint NOT NULL
);

CREATE TABLE flood.rounds_weapons (
    round integer NOT NULL,
    ply integer NOT NULL,
    weapon integer NOT NULL,
    shots integer NOT NULL,
    hits integer NOT NULL
);

CREATE TABLE flood.bans (
    steamid text PRIMARY KEY,
    steamid64 text,
    reason text NOT NULL,
    admin text NOT NULL,
    unban_ts bigint NOT NULL,
    ban_ts bigint NOT NULL,
    banned_at timestamp,
    unban_at timestamp,
    is_permanent boolean NOT NULL DEFAULT false,
    is_anticheat boolean NOT NULL DEFAULT false,
    clean_admin text NOT NULL,
    clean_reason text NOT NULL,
    name text,
    modified_time text,
    modified_admin text
);

CREATE TABLE flood.infractions (
    id integer PRIMARY KEY,
    perpsteamid text NOT NULL,
    perpsteamid64 text,
    perpnick text,
    unbanat timestamp,
    is_permanent boolean NOT NULL DEFAULT false,
    date timestamp NOT NULL,
    adminsteamid text NOT NULL,
    adminsteamid64 text,
    adminnick text NOT NULL,
    is_anticheat boolean NOT NULL DEFAULT false,
    is_votekick boolean NOT NULL DEFAULT false,
    modifieddate timestamp,
    modifiedby text,
    reason text NOT NULL,
    clean_reason text NOT NULL,
    threadid integer,
    type text NOT NULL,
    cluster text NOT NULL,
    removed boolean NOT NULL DEFAULT false
);

CREATE TABLE flood.songs_new (
    urlid text PRIMARY KEY,
    title text NOT NULL,
    length integer NOT NULL DEFAULT 0,
    autoplay boolean NOT NULL DEFAULT false,
    autoplay_phases integer NOT NULL DEFAULT 0,
    autoplay_events jsonb,
    autoplay_freq smallint NOT NULL DEFAULT 1,
    autoplay_onlyfirst boolean NOT NULL DEFAULT false,
    added timestamp NOT NULL,
    uploader text NOT NULL,
    uploader_steam64 text,
    removed boolean NOT NULL DEFAULT false
);

CREATE TABLE flood.songs_summer (
    urlid text PRIMARY KEY,
    title text NOT NULL,
    length integer NOT NULL DEFAULT 0,
    autoplay boolean NOT NULL DEFAULT false,
    autoplay_phases integer NOT NULL DEFAULT 0,
    autoplay_events jsonb,
    autoplay_freq smallint NOT NULL DEFAULT 1,
    autoplay_onlyfirst boolean NOT NULL DEFAULT false,
    added timestamp NOT NULL,
    uploader text NOT NULL,
    uploader_steam64 text,
    removed boolean NOT NULL DEFAULT false
);

-- ==================== BATTLE ROYALE ====================
DROP TABLE IF EXISTS battleroyale.kills CASCADE;
DROP TABLE IF EXISTS battleroyale.cointransactions CASCADE;
DROP TABLE IF EXISTS battleroyale.playeritems CASCADE;
DROP TABLE IF EXISTS battleroyale.achievements CASCADE;
DROP TABLE IF EXISTS battleroyale.playerdata CASCADE;
DROP TABLE IF EXISTS battleroyale.config_weapons CASCADE;

CREATE TABLE battleroyale.config_weapons (
    id smallint PRIMARY KEY,
    name text NOT NULL,
    is_placeholder boolean NOT NULL DEFAULT true
);

CREATE TABLE battleroyale.playerdata (
    id integer PRIMARY KEY,
    exp bigint NOT NULL DEFAULT 0,
    playtime bigint NOT NULL DEFAULT 0,
    lastplayed timestamp,
    roundswon integer NOT NULL DEFAULT 0,
    rounds integer NOT NULL DEFAULT 0,
    plvl integer NOT NULL DEFAULT 0,
    kills integer NOT NULL DEFAULT 0,
    deaths integer NOT NULL DEFAULT 0,
    kd real NOT NULL DEFAULT 0,
    achcount smallint NOT NULL DEFAULT 0
);

CREATE TABLE battleroyale.achievements (
    id integer NOT NULL,
    achkey text NOT NULL,
    value integer NOT NULL DEFAULT 0
);

CREATE TABLE battleroyale.playeritems (
    id integer NOT NULL,
    item text NOT NULL,
    equipped boolean NOT NULL DEFAULT false,
    modifiers text,
    transaction integer
);

CREATE TABLE battleroyale.cointransactions (
    transid integer PRIMARY KEY,
    pid integer NOT NULL,
    date timestamp NOT NULL,
    amount integer NOT NULL,
    type smallint NOT NULL,
    comment text NOT NULL DEFAULT ''
);

CREATE TABLE battleroyale.kills (
    id integer PRIMARY KEY,
    killer integer,
    victim integer NOT NULL,
    datetime timestamp NOT NULL,
    weapon smallint,
    distance integer,
    headshot boolean,
    teamkill boolean,
    spherekill boolean NOT NULL DEFAULT false,
    worldkill boolean NOT NULL DEFAULT false
);

-- ==================== XENFORO ====================
DROP TABLE IF EXISTS xenforo.xf_user_external_auth CASCADE;

CREATE TABLE xenforo.xf_user_external_auth (
    user_id integer NOT NULL,
    provider text NOT NULL,
    provider_key text NOT NULL
);

-- ==================== DPL (Historical Snapshots & Song Requests) ====================
DROP TABLE IF EXISTS dpl.song_requests_logs CASCADE;
DROP TABLE IF EXISTS dpl.song_requests_ratings CASCADE;
DROP TABLE IF EXISTS dpl.song_requests_songs CASCADE;
DROP TABLE IF EXISTS dpl.song_requests_users CASCADE;
DROP TABLE IF EXISTS dpl.propstats_entries CASCADE;
DROP TABLE IF EXISTS dpl.propstats_snapshots CASCADE;
DROP TABLE IF EXISTS dpl.serverstats_snapshots CASCADE;

CREATE TABLE dpl.serverstats_snapshots (
    id integer PRIMARY KEY,
    snapshot_date timestamp NOT NULL,
    total_rounds integer,
    avg_round_duration real,
    players_day integer,
    players_week integer,
    players_month integer,
    players_year integer,
    players_lifetime integer,
    total_playtime_sec bigint,
    total_cash bigint,
    total_tokens bigint,
    total_damage bigint,
    total_destroyed bigint,
    total_props_used bigint,
    total_shots_fired bigint,
    avg_cash real,
    avg_ach real,
    data jsonb NOT NULL
);

CREATE TABLE dpl.propstats_snapshots (
    id integer PRIMARY KEY,
    snapshot_date timestamp NOT NULL
);

CREATE TABLE dpl.propstats_entries (
    snapshot_id integer NOT NULL,
    prop_id smallint NOT NULL,
    name text NOT NULL,
    spawned bigint NOT NULL DEFAULT 0,
    last_sum integer,
    last_count integer,
    since_sum bigint,
    since_count integer
);

CREATE TABLE dpl.song_requests_users (
    id integer PRIMARY KEY,
    xf_id integer,
    xf_name text NOT NULL,
    steamid text NOT NULL,
    rank integer NOT NULL DEFAULT 0,
    restricted integer NOT NULL DEFAULT 0,
    date_joined timestamp,
    date_activity timestamp
);

CREATE TABLE dpl.song_requests_songs (
    id integer PRIMARY KEY,
    user_id integer NOT NULL,
    songtitle text NOT NULL,
    yt_vid text NOT NULL,
    status text NOT NULL,
    date timestamp NOT NULL,
    type_custom boolean NOT NULL DEFAULT false,
    type_phase text,
    type_event text
);

CREATE TABLE dpl.song_requests_ratings (
    id integer PRIMARY KEY,
    user_id integer NOT NULL,
    song_id integer NOT NULL,
    value smallint NOT NULL,
    date timestamp NOT NULL
);

CREATE TABLE dpl.song_requests_logs (
    id integer PRIMARY KEY,
    date timestamp NOT NULL,
    user_id integer NOT NULL,
    msg text NOT NULL
);

-- ==================== ARCHIVE (Pre-computed Summaries) ====================
DROP TABLE IF EXISTS archive.meta CASCADE;
DROP TABLE IF EXISTS archive.player_token_totals CASCADE;
DROP TABLE IF EXISTS archive.br_coin_totals CASCADE;
DROP TABLE IF EXISTS archive.server_stats_summary CASCADE;
DROP TABLE IF EXISTS archive.activity_monthly CASCADE;
DROP TABLE IF EXISTS archive.prop_stats_summary CASCADE;
DROP TABLE IF EXISTS archive.weapon_stats_summary CASCADE;
DROP TABLE IF EXISTS archive.br_weapon_stats_summary CASCADE;
DROP TABLE IF EXISTS archive.staff_history CASCADE;
DROP TABLE IF EXISTS archive.round_player_counts CASCADE;

CREATE TABLE archive.meta (
    key text PRIMARY KEY,
    value jsonb NOT NULL
);

CREATE TABLE archive.player_token_totals (
    pid integer PRIMARY KEY,
    tokens bigint NOT NULL DEFAULT 0
);

CREATE TABLE archive.br_coin_totals (
    pid integer PRIMARY KEY,
    coins bigint NOT NULL DEFAULT 0
);

CREATE TABLE archive.server_stats_summary (
    key text PRIMARY KEY,
    value jsonb NOT NULL
);

CREATE TABLE archive.activity_monthly (
    month date NOT NULL,
    server text NOT NULL,
    sessions bigint NOT NULL,
    unique_players bigint NOT NULL,
    total_seconds bigint NOT NULL
);

CREATE TABLE archive.prop_stats_summary (
    prop_id smallint PRIMARY KEY,
    total_spawned bigint NOT NULL DEFAULT 0,
    total_uses bigint NOT NULL DEFAULT 0,
    recent_spawned bigint NOT NULL DEFAULT 0,
    recent_uses bigint NOT NULL DEFAULT 0,
    first_round integer,
    last_round integer
);

CREATE TABLE archive.weapon_stats_summary (
    weapon_id integer PRIMARY KEY,
    total_uses bigint NOT NULL DEFAULT 0,
    total_shots bigint NOT NULL DEFAULT 0,
    total_hits bigint NOT NULL DEFAULT 0,
    accuracy real NOT NULL DEFAULT 0
);

CREATE TABLE archive.br_weapon_stats_summary (
    weapon_id smallint PRIMARY KEY,
    kills bigint NOT NULL DEFAULT 0,
    headshots bigint NOT NULL DEFAULT 0
);

CREATE TABLE archive.staff_history (
    steamid text PRIMARY KEY,
    steamid64 text,
    player_id integer,
    nick text NOT NULL,
    current_viprank smallint NOT NULL DEFAULT 0,
    peak_viprank smallint NOT NULL DEFAULT 0,
    infraction_count integer NOT NULL DEFAULT 0,
    first_seen timestamp,
    last_seen timestamp,
    nationality text
);

CREATE TABLE archive.round_player_counts (
    round integer PRIMARY KEY,
    playercount smallint NOT NULL DEFAULT 0
);
