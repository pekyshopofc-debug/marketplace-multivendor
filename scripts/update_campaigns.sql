-- 1. Create Campaigns Table
CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Link Vouchers to Stores and Campaigns
-- We are modifying existing table, so we use ADD COLUMN
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS store_id TEXT REFERENCES stores(id);
ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS campaign_id TEXT REFERENCES campaigns(id);

-- 3. Campaign Participants (Stores that opted-in)
CREATE TABLE IF NOT EXISTS campaign_participants (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active', -- active, opted_out
    UNIQUE(campaign_id, store_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_vouchers_store_id ON vouchers(store_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_campaign_id ON vouchers(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_participants_store ON campaign_participants(store_id);
CREATE INDEX IF NOT EXISTS idx_campaign_participants_campaign ON campaign_participants(campaign_id);
