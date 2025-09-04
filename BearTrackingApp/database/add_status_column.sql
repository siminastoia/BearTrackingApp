-- Adaugă coloana status la tabela bear_reports dacă nu există
-- Acest script este sigur să fie rulat de mai multe ori

-- 1. Creează tipul ENUM dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') THEN
        CREATE TYPE report_status AS ENUM ('new', 'in_progress', 'closed');
        RAISE NOTICE 'Created report_status enum type';
    ELSE
        RAISE NOTICE 'report_status enum type already exists';
    END IF;
END $$;

-- 2. Adaugă coloana status dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bear_reports' AND column_name = 'status') THEN
        ALTER TABLE bear_reports 
        ADD COLUMN status report_status DEFAULT 'new' NOT NULL;
        RAISE NOTICE 'Added status column to bear_reports table';
    ELSE
        RAISE NOTICE 'status column already exists in bear_reports table';
    END IF;
END $$;

-- 3. Creează index pentru performanță dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_bear_reports_status') THEN
        CREATE INDEX idx_bear_reports_status ON bear_reports(status);
        RAISE NOTICE 'Created index idx_bear_reports_status';
    ELSE
        RAISE NOTICE 'Index idx_bear_reports_status already exists';
    END IF;
END $$;

-- 4. Actualizează politicile RLS pentru autorități
DROP POLICY IF EXISTS "Authorities can update status" ON bear_reports;
CREATE POLICY "Authorities can update status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- 5. Actualizează toate rapoartele existente să aibă statusul 'new'
UPDATE bear_reports SET status = 'new' WHERE status IS NULL;

-- 6. Verificare finală
DO $$
DECLARE
    column_exists boolean;
    enum_exists boolean;
    total_reports integer;
    reports_with_status integer;
BEGIN
    -- Verifică coloana
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bear_reports' AND column_name = 'status'
    ) INTO column_exists;
    
    -- Verifică enum-ul
    SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'report_status'
    ) INTO enum_exists;
    
    -- Numără rapoartele
    SELECT COUNT(*) FROM bear_reports INTO total_reports;
    SELECT COUNT(*) FROM bear_reports WHERE status IS NOT NULL INTO reports_with_status;
    
    RAISE NOTICE 'Final verification:';
    RAISE NOTICE 'Column status exists: %', column_exists;
    RAISE NOTICE 'Enum report_status exists: %', enum_exists;
    RAISE NOTICE 'Total reports: %', total_reports;
    RAISE NOTICE 'Reports with status: %', reports_with_status;
    
    IF column_exists AND enum_exists THEN
        RAISE NOTICE 'SUCCESS: Status column has been set up successfully!';
    ELSE
        RAISE WARNING 'Some components may be missing. Please check the logs above.';
    END IF;
END $$;