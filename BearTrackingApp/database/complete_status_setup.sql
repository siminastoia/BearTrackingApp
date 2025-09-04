-- Script complet pentru configurarea coloanei status cu enum-ul corect
-- Acest script rezolvă toate problemele legate de statusul rapoartelor

-- 1. Șterge enum-ul existent dacă are valori greșite și recreează-l
DO $$
DECLARE
    enum_exists boolean;
    column_exists boolean;
BEGIN
    -- Verifică dacă coloana există
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bear_reports' AND column_name = 'status'
    ) INTO column_exists;
    
    -- Verifică dacă enum-ul există
    SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') INTO enum_exists;
    
    -- Dacă coloana există, o șterge temporar pentru a putea recrea enum-ul
    IF column_exists THEN
        ALTER TABLE bear_reports DROP COLUMN status;
        RAISE NOTICE 'Dropped existing status column';
    END IF;
    
    -- Dacă enum-ul există, îl șterge
    IF enum_exists THEN
        DROP TYPE report_status CASCADE;
        RAISE NOTICE 'Dropped existing report_status enum';
    END IF;
    
    -- Creează enum-ul cu valorile corecte
    CREATE TYPE report_status AS ENUM ('new', 'in_progress', 'closed');
    RAISE NOTICE 'Created report_status enum with values: new, in_progress, closed';
    
    -- Adaugă coloana cu enum-ul nou
    ALTER TABLE bear_reports 
    ADD COLUMN status report_status DEFAULT 'new' NOT NULL;
    RAISE NOTICE 'Added status column with report_status type';
END $$;

-- 2. Creează index pentru performanță
CREATE INDEX IF NOT EXISTS idx_bear_reports_status ON bear_reports(status);

-- 3. Actualizează politicile RLS
DROP POLICY IF EXISTS "Authorities can update status" ON bear_reports;
CREATE POLICY "Authorities can update status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- 4. Permite tuturor să citească statusul
DROP POLICY IF EXISTS "Everyone can read status" ON bear_reports;
CREATE POLICY "Everyone can read status" ON bear_reports
  FOR SELECT USING (true);

-- 5. Verificare finală
DO $$
DECLARE
    enum_values text[];
    column_exists boolean;
    total_reports integer;
BEGIN
    -- Verifică coloana
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bear_reports' AND column_name = 'status'
    ) INTO column_exists;
    
    -- Verifică valorile enum-ului
    SELECT array_agg(enumlabel ORDER BY enumsortorder) 
    INTO enum_values
    FROM pg_enum 
    WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status');
    
    -- Numără rapoartele
    SELECT COUNT(*) FROM bear_reports INTO total_reports;
    
    RAISE NOTICE 'Final verification:';
    RAISE NOTICE 'Column status exists: %', column_exists;
    RAISE NOTICE 'Enum values: %', enum_values;
    RAISE NOTICE 'Total reports: %', total_reports;
    
    IF column_exists AND 'new' = ANY(enum_values) AND 'in_progress' = ANY(enum_values) AND 'closed' = ANY(enum_values) THEN
        RAISE NOTICE 'SUCCESS: Status column and enum are correctly configured!';
    ELSE
        RAISE WARNING 'Configuration may be incomplete. Please check the logs above.';
    END IF;
END $$;