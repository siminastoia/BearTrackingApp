-- Script pentru adăugarea sistemului de roluri în aplicația Bear Tracking

-- 1. Adaugă coloana role în tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin'));

-- 2. Actualizează profilurile existente să aibă rolul 'user' dacă nu au unul setat
UPDATE public.profiles 
SET role = 'user' 
WHERE role IS NULL;

-- 3. Creează un index pentru performanță
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 4. Actualizează politicile RLS pentru a include verificarea rolurilor

-- Permite tuturor utilizatorilor să-și citească propriul profil
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

-- Permite tuturor utilizatorilor să-și actualizeze propriul profil (dar nu rolul)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id AND 
        -- Doar superadmin poate schimba rolurile, alții nu pot modifica coloana role
        (EXISTS (
             SELECT 1 FROM public.profiles 
             WHERE id = auth.uid() AND role = 'superadmin'
         ) OR 
         -- Pentru utilizatorii normali, verificăm că nu încearcă să schimbe rolul
         -- prin compararea cu rolul curent din baza de date
         role = (SELECT role FROM public.profiles WHERE id = auth.uid()))
    );

-- Permite tuturor utilizatorilor să-și creeze propriul profil
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id AND role = 'user');

-- Permite tuturor utilizatorilor să-și șteargă propriul profil
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
CREATE POLICY "Users can delete own profile" ON public.profiles
    FOR DELETE USING (auth.uid() = id);

-- Permite admin și superadmin să vadă toate profilurile
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
        )
    );

-- Permite doar superadmin să actualizeze rolurile altor utilizatori
DROP POLICY IF EXISTS "Superadmin can update user roles" ON public.profiles;
CREATE POLICY "Superadmin can update user roles" ON public.profiles
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'superadmin'
        )
    );

-- 5. Creează o funcție pentru a verifica rolul utilizatorului
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS TEXT AS $$
BEGIN
    RETURN (
        SELECT role 
        FROM public.profiles 
        WHERE id = user_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Creează o funcție pentru a verifica dacă utilizatorul are un anumit rol sau mai mare
CREATE OR REPLACE FUNCTION public.has_role_or_higher(user_id UUID, required_role TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_role TEXT;
    role_hierarchy JSONB := '{"user": 1, "admin": 2, "superadmin": 3}';
BEGIN
    SELECT role INTO user_role FROM public.profiles WHERE id = user_id;
    
    IF user_role IS NULL THEN
        RETURN FALSE;
    END IF;
    
    RETURN (role_hierarchy->>user_role)::INTEGER >= (role_hierarchy->>required_role)::INTEGER;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Comentarii pentru documentație
COMMENT ON COLUMN public.profiles.role IS 'Rolul utilizatorului: user, admin, sau superadmin';
COMMENT ON FUNCTION public.get_user_role(UUID) IS 'Returnează rolul unui utilizator pe baza ID-ului';
COMMENT ON FUNCTION public.has_role_or_higher(UUID, TEXT) IS 'Verifică dacă utilizatorul are un anumit rol sau mai mare';

-- 8. Acordă permisiuni pentru funcții
GRANT EXECUTE ON FUNCTION public.get_user_role(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role_or_higher(UUID, TEXT) TO authenticated;

-- Mesaj de confirmare
SELECT 'Sistemul de roluri a fost implementat cu succes!' as message;