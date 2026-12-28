-- Name lists (single row for shared list)
CREATE TABLE name_lists (
  id int PRIMARY KEY DEFAULT 1,
  first_names text[] NOT NULL DEFAULT '{}',
  last_names text[] NOT NULL DEFAULT '{}',
  selected_domains text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

-- Generation history
CREATE TABLE history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Used pairs for duplicate prevention
CREATE TABLE used_pairs (
  pair_key text PRIMARY KEY,
  history_id uuid REFERENCES history(id)
);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE history;
ALTER PUBLICATION supabase_realtime ADD TABLE name_lists;

-- Insert default name_lists row with all domains selected
INSERT INTO name_lists (id, first_names, last_names, selected_domains) 
VALUES (1, '{}', '{}', ARRAY['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'proton.me']);

-- RLS policies (allow all since app has password protection)
ALTER TABLE name_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;
ALTER TABLE used_pairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on name_lists" ON name_lists FOR ALL USING (true);
CREATE POLICY "Allow all on history" ON history FOR ALL USING (true);
CREATE POLICY "Allow all on used_pairs" ON used_pairs FOR ALL USING (true);
