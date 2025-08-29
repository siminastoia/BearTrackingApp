-- Add source field to bear_reports table
ALTER TABLE bear_reports ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'app';

-- Add index for source field
CREATE INDEX IF NOT EXISTS idx_bear_reports_source ON bear_reports(source);

-- Comment for documentation
COMMENT ON COLUMN bear_reports.source IS 'Source of the report: app (online), sms_offline (offline via SMS)';