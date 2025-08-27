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

-- Permite tuturor utilizatorilor să-și actualizeze propriul profil
-- Utilizatorii normali nu pot să-și schimbe rolul
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Permite tuturor utilizatorilor să-și creeze propriul profil
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id AND role = 'user');

-- Permite tuturor utilizatorilor să-și șteargă propriul profil
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
CREATE POLICY "Users can delete own profile" ON public.profiles
    FOR DELETE USING (auth.uid() = id);

-- Permite admin și superadmin să vadă toate profilurile
-- Folosim o funcție pentru a evita recursiunea
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (
        public.has_role_or_higher(auth.uid(), 'admin')
    );

-- Permite doar superadmin să actualizeze rolurile altor utilizatori
DROP POLICY IF EXISTS "Superadmin can update user roles" ON public.profiles;
CREATE POLICY "Superadmin can update user roles" ON public.profiles
    FOR UPDATE USING (
        public.has_role_or_higher(auth.uid(), 'superadmin')
    )
    WITH CHECK (
        public.has_role_or_higher(auth.uid(), 'superadmin')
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

-- 7. Creează o funcție pentru a preveni modificarea rolului de către utilizatorii normali
CREATE OR REPLACE FUNCTION public.prevent_role_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Dacă utilizatorul încearcă să-și schimbe rolul
    IF OLD.role IS DISTINCT FROM NEW.role THEN
        -- Verifică dacă utilizatorul curent este superadmin
        IF NOT EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role = 'superadmin'
        ) THEN
            -- Dacă nu este superadmin, păstrează rolul vechi
            NEW.role := OLD.role;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Creează trigger pentru a preveni modificarea rolului
DROP TRIGGER IF EXISTS prevent_role_change_trigger ON public.profiles;
CREATE TRIGGER prevent_role_change_trigger
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_role_change();

-- 9. Comentarii pentru documentație
COMMENT ON COLUMN public.profiles.role IS 'Rolul utilizatorului: user, admin, sau superadmin';
COMMENT ON FUNCTION public.get_user_role(UUID) IS 'Returnează rolul unui utilizator pe baza ID-ului';
COMMENT ON FUNCTION public.has_role_or_higher(UUID, TEXT) IS 'Verifică dacă utilizatorul are un anumit rol sau mai mare';
COMMENT ON FUNCTION public.prevent_role_change() IS 'Previne modificarea rolului de către utilizatorii care nu sunt superadmin';

-- 10. Acordă permisiuni pentru funcții
GRANT EXECUTE ON FUNCTION public.get_user_role(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role_or_higher(UUID, TEXT) TO authenticated;

-- Mesaj de confirmare
SELECT 'Sistemul de roluri a fost implementat cu succes!' as message;