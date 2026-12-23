-- Ranks: 5=Jr. Mod, 6=Mod, 7=Sr. Mod, 8=Admin, 9=Super Admin, 10=Founder
UPDATE archive.staff_history
SET peak_viprank = 6
WHERE steamid = 'STEAM_0:0:29495527'; -- -12 syl

UPDATE archive.staff_history
SET peak_viprank = 8,
    current_viprank = 3 -- Gold
WHERE steamid = 'STEAM_0:0:34760319'; --Pit

