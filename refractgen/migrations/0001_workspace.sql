PRAGMA foreign_keys = ON;
CREATE TABLE users (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password TEXT NOT NULL, recovery TEXT NOT NULL, accepted_at INTEGER NOT NULL, terms_version TEXT NOT NULL
);
CREATE TABLE workspaces (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE members (
 workspace TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
 user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 PRIMARY KEY(workspace,user)
);
CREATE INDEX members_by_user ON members(user);
CREATE TABLE sessions (
 hash TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
);
CREATE TABLE invitations (
 hash TEXT PRIMARY KEY, workspace TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE, expires INTEGER NOT NULL
);
CREATE TABLE projects (
 id TEXT PRIMARY KEY, workspace TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
 name TEXT NOT NULL, created INTEGER NOT NULL, UNIQUE(workspace,name)
);
CREATE TABLE scans (
 id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 request_key TEXT NOT NULL, created INTEGER NOT NULL, files INTEGER NOT NULL,
 origin TEXT NOT NULL, findings TEXT NOT NULL, UNIQUE(project,request_key)
);
CREATE INDEX scans_by_project ON scans(project,created DESC);
CREATE TABLE triage (
 project TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 finding TEXT NOT NULL, status TEXT NOT NULL, updated INTEGER NOT NULL,
 PRIMARY KEY(project,finding)
);
CREATE TABLE tokens (
 hash TEXT PRIMARY KEY, project TEXT NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
 created INTEGER NOT NULL
);
CREATE TABLE rate_limits (
 key TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL
);
