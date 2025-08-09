-- Database update script for Asset Management System
-- Run this script to update existing database with new fields
-- Add priority column to requests table if it doesn't exist
DO $$ BEGIN IF NOT EXISTS (
  SELECT 1
  FROM information_schema.columns
  WHERE table_name = 'requests'
    AND column_name = 'priority'
) THEN
ALTER TABLE requests
ADD COLUMN priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high'));
END IF;
END $$;
-- Update status constraint to include 'picked_up'
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_status_check;
ALTER TABLE requests
ADD CONSTRAINT requests_status_check CHECK (
    status IN ('pending', 'approved', 'rejected', 'picked_up')
  );
-- Update existing requests to have medium priority if they don't have one
UPDATE requests
SET priority = 'medium'
WHERE priority IS NULL;
-- Display the updated schema
SELECT 'Requests table updated with priority field and picked_up status' as info;