PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar_url TEXT,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar_url TEXT,
  niche TEXT NOT NULL,
  description TEXT NOT NULL,
  plan TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'onboarding', 'paused', 'archived')),
  primary_contact TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  socials_json TEXT NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL,
  next_delivery TEXT,
  monthly_content_quota INTEGER NOT NULL DEFAULT 0,
  owner_id TEXT REFERENCES users(id),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  created_by_id TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id),
  archived_at TEXT,
  archived_by_id TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  objective TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('planning', 'active', 'paused', 'completed', 'archived')),
  assignee_id TEXT REFERENCES users(id),
  notes TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  created_by_id TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id),
  archived_at TEXT,
  archived_by_id TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS contents (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id),
  campaign_id TEXT REFERENCES campaigns(id),
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('post', 'carousel', 'reels', 'story', 'video', 'campaign', 'single')),
  channel TEXT NOT NULL CHECK (channel IN ('instagram', 'facebook', 'tiktok', 'linkedin', 'youtube', 'x', 'other')),
  format TEXT NOT NULL,
  briefing TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL,
  publish_date TEXT,
  assignee_id TEXT REFERENCES users(id),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL CHECK (status IN ('idea', 'planned', 'production', 'ready', 'published', 'late', 'archived')),
  notes TEXT NOT NULL DEFAULT '',
  reference_links_json TEXT NOT NULL DEFAULT '[]',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  created_by_id TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id),
  archived_at TEXT,
  archived_by_id TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id),
  content_id TEXT REFERENCES contents(id),
  campaign_id TEXT REFERENCES campaigns(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  assignee_id TEXT REFERENCES users(id),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  deadline TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'late', 'canceled')),
  notes TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  created_by_id TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id),
  archived_at TEXT,
  archived_by_id TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('client', 'content', 'campaign')),
  entity_id TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('file', 'link')),
  category TEXT NOT NULL CHECK (category IN ('briefing', 'asset', 'document', 'reference')),
  storage_provider TEXT,
  storage_key TEXT,
  file_name TEXT,
  mime_type TEXT,
  size_bytes INTEGER,
  preview_url TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  created_by_id TEXT REFERENCES users(id),
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id),
  archived_at TEXT,
  archived_by_id TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('client', 'content', 'campaign', 'task', 'resource')),
  entity_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'workspace-settings',
  profile_name TEXT NOT NULL,
  profile_email TEXT NOT NULL,
  role TEXT NOT NULL,
  timezone TEXT NOT NULL,
  week_starts_on TEXT NOT NULL CHECK (week_starts_on IN ('monday', 'sunday')),
  notification_digest TEXT NOT NULL,
  channels_json TEXT NOT NULL,
  content_types_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by_id TEXT REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_client_status ON campaigns(client_id, status);
CREATE INDEX IF NOT EXISTS idx_contents_client_status_deadline ON contents(client_id, status, deadline);
CREATE INDEX IF NOT EXISTS idx_contents_campaign_id ON contents(campaign_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status_deadline ON tasks(status, deadline);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_status ON tasks(assignee_id, status);
CREATE INDEX IF NOT EXISTS idx_resources_entity ON resources(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activities_entity ON activities(entity_type, entity_id, created_at DESC);
