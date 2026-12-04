CREATE TABLE github_sources (
  scan TEXT PRIMARY KEY REFERENCES scans(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  ref TEXT NOT NULL,
  commit_sha TEXT NOT NULL,
  folder TEXT NOT NULL
);
