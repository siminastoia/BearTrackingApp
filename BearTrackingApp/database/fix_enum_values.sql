-- Script pentru verificarea și corectarea valorilor enum-ului report_status

-- 1. Verifică valorile actuale ale enum-ului
DO $$
DECLARE
    enum_values text[];
BEGIN
    SELECT array_agg(enumlabel ORDER BY enumsortorder) 
    INTO enum_values
    FROM pg_enum 
    WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status');
    
    RAISE NOTICE 'Current enum values: %', enum_values;
END $$;

-- 2. Verifică dacă enum-ul există și are valorile corecte
DO $$
DECLARE
    enum_exists boolean;
    has_new boolean;
    has_in_progress boolean;
    has_closed boolean;
BEGIN
    -- Verifică dacă enum-ul există
    SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') INTO enum_exists;
    
    IF enum_exists THEN
        -- Verifică valorile specifice
        SELECT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status')
            AND enumlabel = 'new'
        ) INTO has_new;
        
        SELECT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status')
            AND enumlabel = 'in_progress'
        ) INTO has_in_progress;
        
        SELECT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status')
            AND enumlabel = 'closed'
        ) INTO has_closed;
        
        RAISE NOTICE 'Enum exists: %, has new: %, has in_progress: %, has closed: %', 
                     enum_exists, has_new, has_in_progress, has_closed;
        
        -- Adaugă valorile lipsă
        IF NOT has_new THEN
            ALTER TYPE report_status ADD VALUE 'new';
            RAISE NOTICE 'Added value: new';
        END IF;
        
        IF NOT has_in_progress THEN
            ALTER TYPE report_status ADD VALUE 'in_progress';
            RAISE NOTICE 'Added value: in_progress';
        END IF;
        
        IF NOT has_closed THEN
            ALTER TYPE report_status ADD VALUE 'closed';
            RAISE NOTICE 'Added value: closed';
        END IF;
    ELSE
        -- Creează enum-ul cu valorile corecte
        CREATE TYPE report_status AS ENUM ('new', 'in_progress', 'closed');
        RAISE NOTICE 'Created report_status enum with correct values';
    END IF;
END $$;

-- 3. Verificare finală
DO $$
DECLARE
    enum_values text[];
BEGIN
    SELECT array_agg(enumlabel ORDER BY enumsortorder) 
    INTO enum_values
    FROM pg_enum 
    WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'report_status');
    
    RAISE NOTICE 'Final enum values: %', enum_values;
    
    IF 'new' = ANY(enum_values) AND 'in_progress' = ANY(enum_values) AND 'closed' = ANY(enum_values) THEN
        RAISE NOTICE 'SUCCESS: All required enum values are present!';
    ELSE
        RAISE WARNING 'Some enum values may still be missing';
    END IF;
END $$;