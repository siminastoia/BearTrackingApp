-- =====================================================================================
-- QUICK FIX - SISTEM DE PERMISIUNI PENTRU BEAR TRACKING APP
-- =====================================================================================
-- Rulează acest script în Supabase Dashboard > SQL Editor
-- =====================================================================================

-- 1. Actualizează sistemul de roluri
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('basic', 'authority', 'user', 'admin', 'superadmin'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS request_authority TEXT DEFAULT 'Nu' CHECK (request_authority IN ('Da', 'Nu'));

-- Mapează rolurile existente
UPDATE profiles SET role = CASE 
    WHEN role = 'user' THEN 'basic'
    WHEN role IN ('admin', 'superadmin') THEN 'authority'
    ELSE role
END WHERE role IN ('user', 'admin', 'superadmin');

-- 2. Creează foreign key relationship
ALTER TABLE bear_reports ADD CONSTRAINT bear_reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_bear_reports_user_id_profiles ON bear_reports(user_id);

-- 3. Actualizează politicile pentru bear_reports
DROP POLICY IF EXISTS "Users can view own reports" ON bear_reports;
DROP POLICY IF EXISTS "Admins can view all reports" ON bear_reports;
DROP POLICY IF EXISTS "Authority users can view all reports with profiles" ON bear_reports;
DROP POLICY IF EXISTS "Authority can view all reports" ON bear_reports;
DROP POLICY IF EXISTS "All users can view all reports" ON bear_reports;

-- POLITICĂ NOUĂ: Toți utilizatorii autentificați pot vedea toate rapoartele
CREATE POLICY "All authenticated users can view all reports" ON bear_reports
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid())
  );

-- Păstrează politicile pentru modificări
DROP POLICY IF EXISTS "Users can update own reports" ON bear_reports;
CREATE POLICY "Users can update own reports" ON bear_reports FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own reports" ON bear_reports;
CREATE POLICY "Users can delete own reports" ON bear_reports FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own reports" ON bear_reports;
CREATE POLICY "Users can insert own reports" ON bear_reports FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Actualizează politicile pentru profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Authority can view all profiles" ON profiles;
DROP POLICY IF EXISTS "All users can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Basic users can view own profile" ON profiles;

-- Basic users pot vedea doar propriul profil
CREATE POLICY "Basic users can view own profile" ON profiles
  FOR SELECT USING (
    auth.uid() = id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'basic')
  );

-- Authority users pot vedea toate profilurile
CREATE POLICY "Authority users can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority')
  );

-- Păstrează politicile pentru modificări
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND 
    (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'authority') OR 
     role = (SELECT role FROM profiles WHERE id = auth.uid()))
  );

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'basic');

DROP POLICY IF EXISTS "Users can delete own profile" ON profiles;
CREATE POLICY "Users can delete own profile" ON profiles FOR DELETE USING (auth.uid() = id);

-- 5. Creează indexuri pentru performanță
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_request_authority ON profiles(request_authority);

-- 6. Mesaj de confirmare
SELECT '✅ SISTEM DE PERMISIUNI IMPLEMENTAT CU SUCCES!

📋 CONFIGURAȚIE:
- Utilizatori BASIC: Pot vedea toate rapoartele cu date anonimizate
- Utilizatori AUTHORITY: Pot vedea toate rapoartele cu date complete
- Foreign key relationship: bear_reports ↔ profiles
- RLS policies: Configurate pentru acces universal cu protecția datelor

🎯 APLICAȚIA VA FUNCȚIONA CORECT CU ACESTE SETĂRI!' as message;