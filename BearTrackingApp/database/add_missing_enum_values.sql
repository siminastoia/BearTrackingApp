-- Script conservator pentru adăugarea valorilor lipsă la enum-ul report_status
-- Acest script nu șterge datele existente

-- 1. Verifică și afișează valorile actuale ale enum-ului
DO $$
DECLARE
    enum_values text[];
    enum_exists boolean;
BEGIN
    -- Verifică dacă enum-ul există
    SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') INTO enum_exists;
    
    IF enum_exists THEN
        SELECT array_agg(enumlabel ORDER BY enumsortorder) 
        INTO enum_values
        FROM pg_enum 
        WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status');
        
        RAISE NOTICE 'Current enum values: %', enum_values;
    ELSE
        RAISE NOTICE 'Enum report_status does not exist';
    END IF;
END $$;

-- 2. Creează enum-ul dacă nu există
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') THEN
        CREATE TYPE report_status AS ENUM ('new', 'in_progress', 'closed');
        RAISE NOTICE 'Created report_status enum';
    END IF;
END $$;

-- 3. Adaugă valorile lipsă la enum (PostgreSQL nu permite să adaugi valori care există deja)
DO $$
BEGIN
    -- Încearcă să adauge 'new' dacă nu există
    BEGIN
        ALTER TYPE report_status ADD VALUE IF NOT EXISTS 'new';
        RAISE NOTICE 'Added value: new';
    EXCEPTION WHEN duplicate_object THEN
        RAISE NOTICE 'Value new already exists';
    END;
    
    -- Încearcă să adauge 'in_progress' dacă nu există
    BEGIN
        ALTER TYPE report_status ADD VALUE IF NOT EXISTS 'in_progress';
        RAISE NOTICE 'Added value: in_progress';
    EXCEPTION WHEN duplicate_object THEN
        RAISE NOTICE 'Value in_progress already exists';
    END;
    
    -- Încearcă să adauge 'closed' dacă nu există
    BEGIN
        ALTER TYPE report_status ADD VALUE IF NOT EXISTS 'closed';
        RAISE NOTICE 'Added value: closed';
    EXCEPTION WHEN duplicate_object THEN
        RAISE NOTICE 'Value closed already exists';
    END;
END $$;

-- 4. Adaugă coloana dacă nu există
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bear_reports' AND column_name = 'status') THEN
        ALTER TABLE bear_reports 
        ADD COLUMN status report_status DEFAULT 'new' NOT NULL;
        RAISE NOTICE 'Added status column';
    ELSE
        RAISE NOTICE 'Status column already exists';
    END IF;
END $$;

-- 5. Creează index dacă nu există
CREATE INDEX IF NOT EXISTS idx_bear_reports_status ON bear_reports(status);

-- 6. Actualizează politicile RLS
DROP POLICY IF EXISTS "Authorities can update status" ON bear_reports;
CREATE POLICY "Authorities can update status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- 7. Verificare finală
DO $$
DECLARE
    enum_values text[];
    column_exists boolean;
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
    
    RAISE NOTICE 'Final verification:';
    RAISE NOTICE 'Column status exists: %', column_exists;
    RAISE NOTICE 'Final enum values: %', enum_values;
    
    IF column_exists AND 'new' = ANY(enum_values) AND 'in_progress' = ANY(enum_values) AND 'closed' = ANY(enum_values) THEN
        RAISE NOTICE 'SUCCESS: All components are correctly configured!';
    ELSE
        RAISE WARNING 'Some components may still be missing';
    END IF;
END $$;