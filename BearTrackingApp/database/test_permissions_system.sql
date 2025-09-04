-- =====================================================================================
-- SCRIPT DE TESTARE PENTRU SISTEMUL DE PERMISIUNI BEAR TRACKING APP
-- =====================================================================================
-- Acest script te ajută să testezi că sistemul de permisiuni funcționează corect
-- =====================================================================================

-- 1. VERIFICĂ STRUCTURA TABELELOR
-- =====================================================================================

-- Verifică că foreign key constraint există
SELECT 
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'bear_reports'
    AND tc.constraint_name = 'bear_reports_user_id_fkey';

-- Verifică rolurile disponibile
SELECT 
    column_name,
    check_clause
FROM information_schema.check_constraints cc
JOIN information_schema.constraint_column_usage ccu 
    ON cc.constraint_name = ccu.constraint_name
WHERE ccu.table_name = 'profiles' 
    AND ccu.column_name = 'role';

-- 2. VERIFICĂ POLITICILE RLS
-- =====================================================================================

-- Verifică politicile pentru bear_reports
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'bear_reports'
ORDER BY policyname;

-- Verifică politicile pentru profiles
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

-- 3. VERIFICĂ FUNCȚIILE HELPER
-- =====================================================================================

-- Listează funcțiile create
SELECT 
    routine_name,
    routine_type,
    data_type,
    routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
    AND routine_name IN ('is_authority_user', 'is_basic_user', 'get_current_user_role')
ORDER BY routine_name;

-- 4. VERIFICĂ VIEW-URILE
-- =====================================================================================

-- Verifică că view-urile există
SELECT 
    table_name,
    view_definition
FROM information_schema.views
WHERE table_schema = 'public'
    AND table_name IN ('bear_reports_basic_view', 'bear_reports_authority_view')
ORDER BY table_name;

-- 5. TESTEAZĂ DATELE DE EXEMPLU (OPȚIONAL)
-- =====================================================================================

-- ATENȚIE: Acestea sunt doar pentru testare - nu rula în producție!
-- Uncomment doar dacă vrei să creezi date de test

/*
-- Creează utilizatori de test (doar pentru testare)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'basic@test.com', 'encrypted', NOW(), NOW(), NOW()),
    ('22222222-2222-2222-2222-222222222222', 'authority@test.com', 'encrypted', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Creează profile de test
INSERT INTO profiles (id, full_name, phone, blood_type, emergency_contact, role)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'Utilizator Basic', '0721111111', 'A+', 'Contact Basic', 'basic'),
    ('22222222-2222-2222-2222-222222222222', 'Utilizator Authority', '0722222222', 'B+', 'Contact Authority', 'authority')
ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role;

-- Creează rapoarte de test
INSERT INTO bear_reports (id, user_id, latitude, longitude, user_name, phone_number, blood_type, observed_behavior, report_time)
VALUES 
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 45.6427, 25.5887, 'Utilizator Basic', '0721111111', 'A+', 'Urs văzut lângă container', NOW() - INTERVAL '1 day'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 45.6500, 25.6000, 'Utilizator Authority', '0722222222', 'B+', 'Urs agresiv în pădure', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;
*/

-- 6. TESTEAZĂ ACCESUL LA DATE
-- =====================================================================================

-- Testează că poți vedea toate rapoartele (ca utilizator autentificat)
SELECT 
    'Toate rapoartele (fără join cu profiles):' as test_type,
    COUNT(*) as total_reports
FROM bear_reports;

-- Testează join-ul cu profiles (va funcționa doar dacă foreign key există)
SELECT 
    'Rapoarte cu join profiles (pentru authority):' as test_type,
    COUNT(*) as total_reports_with_profiles
FROM bear_reports br
LEFT JOIN profiles p ON br.user_id = p.id;

-- 7. VERIFICĂ INDEXURILE
-- =====================================================================================

-- Verifică indexurile create
SELECT 
    indexname,
    tablename,
    indexdef
FROM pg_indexes
WHERE tablename IN ('bear_reports', 'profiles')
    AND indexname LIKE '%user_id%' OR indexname LIKE '%role%'
ORDER BY tablename, indexname;

-- 8. STATISTICI GENERALE
-- =====================================================================================

-- Statistici despre utilizatori și roluri
SELECT 
    'Statistici utilizatori:' as info,
    role,
    COUNT(*) as numar_utilizatori
FROM profiles
GROUP BY role
ORDER BY role;

-- Statistici despre rapoarte
SELECT 
    'Statistici rapoarte:' as info,
    COUNT(*) as total_rapoarte,
    COUNT(DISTINCT user_id) as utilizatori_cu_rapoarte,
    MIN(report_time) as primul_raport,
    MAX(report_time) as ultimul_raport
FROM bear_reports;

-- 9. MESAJ FINAL
-- =====================================================================================

SELECT 
'🔍 VERIFICARE COMPLETĂ A SISTEMULUI DE PERMISIUNI

✅ Verificări efectuate:
- Foreign key constraint între bear_reports și profiles
- Politici RLS pentru accesul la date
- Funcții helper pentru verificarea rolurilor
- View-uri pentru accesul protejat la date
- Indexuri pentru performanță

📋 URMĂTORII PAȘI PENTRU TESTARE:
1. Conectează-te ca utilizator cu rol "basic"
2. Încearcă să accesezi bear_reports_basic_view
3. Verifică că datele personale sunt "Utilizator anonim" și "Confidențial"
4. Conectează-te ca utilizator cu rol "authority"  
5. Încearcă să accesezi bear_reports_authority_view
6. Verifică că datele personale sunt complete

🎯 APLICAȚIA TREBUIE SĂ FOLOSEASCĂ:
- getAllReports() din reportService.ts pentru accesul universal
- Logica de protecție a datelor este implementată în aplicație
- Baza de date permite accesul, aplicația filtrează datele

' as message;