-- Migration: Add selected_domains column to name_lists
-- Run this if you already have an existing database without the selected_domains column

-- Add the column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'name_lists' AND column_name = 'selected_domains'
  ) THEN
    ALTER TABLE name_lists ADD COLUMN selected_domains text[] NOT NULL DEFAULT '{}';
  END IF;
END $$;

-- Update existing row to have all domains selected by default
UPDATE name_lists 
SET selected_domains = ARRAY['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'proton.me']
WHERE id = 1 AND (selected_domains IS NULL OR array_length(selected_domains, 1) IS NULL OR array_length(selected_domains, 1) = 0);
