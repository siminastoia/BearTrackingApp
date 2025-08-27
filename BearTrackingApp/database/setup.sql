-- Creează tipul enum pentru grupa sanguină
CREATE TYPE blood_type_enum AS ENUM (
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
);

-- Creează tabela profiles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  blood_type blood_type_enum NOT NULL,
  emergency_contact TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activează Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Politică pentru a permite utilizatorilor să-și citească propriul profil
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Politică pentru a permite utilizatorilor să-și insereze propriul profil
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Politică pentru a permite utilizatorilor să-și actualizeze propriul profil
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Politică pentru a permite utilizatorilor să-și șteargă propriul profil
CREATE POLICY "Users can delete own profile" ON profiles
  FOR DELETE USING (auth.uid() = id);

-- Funcție pentru actualizarea automată a câmpului updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger pentru actualizarea automată a câmpului updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comentarii pentru documentație
COMMENT ON TABLE profiles IS 'Tabela pentru stocarea profilurilor utilizatorilor';
COMMENT ON COLUMN profiles.id IS 'ID-ul utilizatorului din auth.users';
COMMENT ON COLUMN profiles.full_name IS 'Numele complet al utilizatorului';
COMMENT ON COLUMN profiles.phone IS 'Numărul de telefon al utilizatorului';
COMMENT ON COLUMN profiles.blood_type IS 'Grupa sanguină a utilizatorului';
COMMENT ON COLUMN profiles.emergency_contact IS 'Persoana de contact în caz de urgență';
COMMENT ON COLUMN profiles.created_at IS 'Data și ora creării profilului';
COMMENT ON COLUMN profiles.updated_at IS 'Data și ora ultimei actualizări a profilului';