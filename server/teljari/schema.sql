-- Ein röð á dag fyrir hvert atvik. Ekkert sem bendir á einstakan vafra eða mann.
CREATE TABLE IF NOT EXISTS teljari (
  dagur   TEXT    NOT NULL,            -- dagur í UTC (íslenskur tími), ÁÁÁÁ-MM-DD
  atvik   TEXT    NOT NULL,            -- open | career | match
  fjoldi  INTEGER NOT NULL DEFAULT 0,  -- hve oft þetta gerðist þann dag
  dags    INTEGER NOT NULL DEFAULT 0,  -- ólíkir gestir þann dag
  viku    INTEGER NOT NULL DEFAULT 0,  -- ekki notað lengur (aðeins 29. des. 2026)
  manadar INTEGER NOT NULL DEFAULT 0,  -- ekki notað lengur
  nyir    INTEGER NOT NULL DEFAULT 0,  -- ekki notað lengur
  PRIMARY KEY (dagur, atvik)
) STRICT, WITHOUT ROWID;
-- Lifir aðeins innan dagsins: eytt rétt eftir miðnætti og við fyrstu heimsókn næsta dags.
CREATE TABLE IF NOT EXISTS gestir (
  dagur TEXT NOT NULL,
  atvik TEXT NOT NULL,
  hakk  TEXT NOT NULL,                 -- SHA-256 af salti dagsins, IP-tölu og tegund vafra
  PRIMARY KEY (dagur, atvik, hakk)
) STRICT, WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS salt (dagur TEXT PRIMARY KEY NOT NULL, salt TEXT NOT NULL) STRICT, WITHOUT ROWID;
-- Það sem spilarar skrifa sjálfir og senda. Hvorki IP-tala né hakk fylgir. Eytt sjálfkrafa eftir ár.
CREATE TABLE IF NOT EXISTS abendingar (
  id     INTEGER PRIMARY KEY,
  timi   TEXT    NOT NULL,             -- ISO-tími í UTC
  texti  TEXT    NOT NULL,             -- mest 1000 stafir
  utgafa TEXT    NOT NULL DEFAULT '',  -- útgáfa leiksins
  taeki  TEXT    NOT NULL DEFAULT '',  -- sími eða tölva og heiti vafra
  skjar  TEXT    NOT NULL DEFAULT '',  -- hvar í leiknum ábendingin var skrifuð
  villa  TEXT    NOT NULL DEFAULT '',  -- síðasta villa sem kom upp í leiknum, ef einhver var
  lokid  INTEGER NOT NULL DEFAULT 0,   -- 1 þegar eigandinn hefur afgreitt hana
  kodi   TEXT    NOT NULL DEFAULT '',  -- slembinúmer sem vafri spilarans bjó til fyrir þessa einu ábendingu, svo svarið rati til baka
  svar   TEXT    NOT NULL DEFAULT '',  -- svar eigandans, birtist spilaranum í leiknum
  svarad TEXT    NOT NULL DEFAULT '',  -- ISO-tími svarsins
  lesid  INTEGER NOT NULL DEFAULT 0    -- 1 þegar svarið hefur verið sótt í leiknum
) STRICT;
CREATE INDEX IF NOT EXISTS abendingar_kodi ON abendingar (kodi) WHERE kodi <> '';
