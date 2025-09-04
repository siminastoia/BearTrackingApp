-- Script final pentru adăugarea coloanei report_status la tabela bear_reports
-- Acest script verifică toate cazurile posibile și este sigur să fie rulat de mai multe ori

-- 1. Verifică și creează tipul ENUM dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status_enum') THEN
        CREATE TYPE report_status_enum AS ENUM ('new', 'in_progress', 'closed');
        RAISE NOTICE 'Created report_status_enum type';
    ELSE
        RAISE NOTICE 'report_status_enum type already exists';
    END IF;
END $$;

-- 2. Verifică și adaugă coloana report_status dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bear_reports' AND column_name = 'report_status') THEN
        ALTER TABLE bear_reports 
        ADD COLUMN report_status report_status_enum DEFAULT 'new' NOT NULL;
        RAISE NOTICE 'Added report_status column to bear_reports table';
    ELSE
        RAISE NOTICE 'report_status column already exists in bear_reports table';
    END IF;
END $$;

-- 3. Verifică și adaugă index pentru performanță dacă nu există
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_bear_reports_status') THEN
        CREATE INDEX idx_bear_reports_status ON bear_reports(report_status);
        RAISE NOTICE 'Created index idx_bear_reports_status';
    ELSE
        RAISE NOTICE 'Index idx_bear_reports_status already exists';
    END IF;
END $$;

-- 4. Actualizează politicile RLS

-- Șterge politicile existente dacă există
DROP POLICY IF EXISTS "Authorities can update report status" ON bear_reports;
DROP POLICY IF EXISTS "Everyone can read report status" ON bear_reports;

-- Creează politica pentru actualizarea statusului de către autorități
CREATE POLICY "Authorities can update report status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Creează politica pentru citirea statusului de către toți utilizatorii
CREATE POLICY "Everyone can read report status" ON bear_reports
  FOR SELECT USING (true);

-- 5. Actualizează toate rapoartele existente să aibă statusul 'new' dacă nu au unul setat
UPDATE bear_reports SET report_status = 'new' WHERE report_status IS NULL;

-- 6. Adaugă comentariu pentru documentație
COMMENT ON COLUMN bear_reports.report_status IS 'Statusul raportului (new, in_progress, closed) - vizibil și modificabil doar pentru autorități';

-- 7. Verifică rezultatul final
DO $$
DECLARE
    column_exists boolean;
    enum_exists boolean;
    index_exists boolean;
BEGIN
    -- Verifică coloana
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bear_reports' AND column_name = 'report_status'
    ) INTO column_exists;
    
    -- Verifică enum-ul
    SELECT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'report_status_enum'
    ) INTO enum_exists;
    
    -- Verifică index-ul
    SELECT EXISTS (
        SELECT 1 FROM pg_indexes WHERE indexname = 'idx_bear_reports_status'
    ) INTO index_exists;
    
    RAISE NOTICE 'Final verification:';
    RAISE NOTICE 'Column report_status exists: %', column_exists;
    RAISE NOTICE 'Enum report_status_enum exists: %', enum_exists;
    RAISE NOTICE 'Index idx_bear_reports_status exists: %', index_exists;
    
    IF column_exists AND enum_exists AND index_exists THEN
        RAISE NOTICE 'SUCCESS: All components have been created successfully!';
    ELSE
        RAISE WARNING 'Some components may be missing. Please check the logs above.';
    END IF;
END $$;