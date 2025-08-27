-- Script pentru a rezolva problema de recursiune infinită în politicile RLS

-- 1. Dezactivează temporar RLS pentru a putea face modificări
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- 2. Șterge toate politicile existente care cauzează recursiunea
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Superadmin can update user roles" ON public.profiles;

-- 3. Recreează politicile simple fără recursiune
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile" ON public.profiles
    FOR DELETE USING (auth.uid() = id);

-- 4. Reactivează RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5. Verifică că politicile sunt active
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'profiles';

-- Mesaj de confirmare
SELECT 'Politicile RLS au fost resetate cu succes!' as message;