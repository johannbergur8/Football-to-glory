-- Ein röð á dag fyrir hvert atvik. Ekkert sem bendir á einstakan vafra eða mann.
CREATE TABLE IF NOT EXISTS teljari (
  dagur   TEXT    NOT NULL,            -- dagur í UTC (íslenskur tími), ÁÁÁÁ-MM-DD
  atvik   TEXT    NOT NULL,            -- open | career | match
  fjoldi  INTEGER NOT NULL DEFAULT 0,  -- hve oft þetta gerðist þann dag
  dags    INTEGER NOT NULL DEFAULT 0,  -- vafrar sem gerðu þetta í fyrsta sinn þann dag
  viku    INTEGER NOT NULL DEFAULT 0,  -- vafrar sem gerðu þetta í fyrsta sinn í vikunni (mán.–sun.)
  manadar INTEGER NOT NULL DEFAULT 0,  -- vafrar sem gerðu þetta í fyrsta sinn í mánuðinum
  nyir    INTEGER NOT NULL DEFAULT 0,  -- vafrar sem gerðu þetta í fyrsta sinn yfirleitt
  PRIMARY KEY (dagur, atvik)
) STRICT, WITHOUT ROWID;
