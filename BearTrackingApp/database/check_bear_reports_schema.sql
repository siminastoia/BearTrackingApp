-- Script pentru verificarea schemei tabelei bear_reports
-- Rulează acest script în Supabase Dashboard pentru a vedea structura actuală

-- 1. Verifică toate coloanele din tabela bear_reports
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'bear_reports' 
ORDER BY ordinal_position;

-- 2. Verifică dacă există tipul enum report_status_enum
SELECT 
    enumlabel as enum_values
FROM pg_enum 
WHERE enumtypid = (
    SELECT oid FROM pg_type WHERE typname = 'report_status_enum'
);

-- 3. Verifică index-urile pe tabela bear_reports
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'bear_reports';

-- 4. Verifică politicile RLS pe tabela bear_reports
SELECT 
    policyname,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'bear_reports';

-- 5. Verifică dacă tabela are RLS activat
SELECT 
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'bear_reports';