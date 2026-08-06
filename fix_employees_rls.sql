-- Enable RLS
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies to avoid conflicts (optional but recommended)
DROP POLICY IF EXISTS "Enable read access for all users" ON employees;
DROP POLICY IF EXISTS "Enable insert access for authenticated users" ON employees;
DROP POLICY IF EXISTS "Enable update access for authenticated users" ON employees;
DROP POLICY IF EXISTS "Enable delete access for authenticated users" ON employees;

-- Create policies for full CRUD
CREATE POLICY "Enable read access for all users" ON employees FOR SELECT USING (true);
CREATE POLICY "Enable insert access for authenticated users" ON employees FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for authenticated users" ON employees FOR UPDATE USING (true);
CREATE POLICY "Enable delete access for authenticated users" ON employees FOR DELETE USING (true);
