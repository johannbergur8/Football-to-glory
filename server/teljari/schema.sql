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
