-- Creează tabela pentru rapoartele de urși
CREATE TABLE bear_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  user_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  blood_type TEXT,
  observed_behavior TEXT,
  report_time TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activează Row Level Security (RLS)
ALTER TABLE bear_reports ENABLE ROW LEVEL SECURITY;

-- Politică pentru a permite utilizatorilor să-și citească propriile rapoarte
CREATE POLICY "Users can view own reports" ON bear_reports
  FOR SELECT USING (auth.uid() = user_id);

-- Politică pentru a permite utilizatorilor să-și insereze propriile rapoarte
CREATE POLICY "Users can insert own reports" ON bear_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Politică pentru a permite utilizatorilor să-și actualizeze propriile rapoarte
CREATE POLICY "Users can update own reports" ON bear_reports
  FOR UPDATE USING (auth.uid() = user_id);

-- Politică pentru a permite utilizatorilor să-și șteargă propriile rapoarte
CREATE POLICY "Users can delete own reports" ON bear_reports
  FOR DELETE USING (auth.uid() = user_id);

-- Politică pentru a permite adminilor să vadă toate rapoartele
CREATE POLICY "Admins can view all reports" ON bear_reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'superadmin')
    )
  );

-- Politică pentru a permite adminilor să actualizeze toate rapoartele
CREATE POLICY "Admins can update all reports" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'superadmin')
    )
  );

-- Politică pentru a permite super adminilor să șteargă toate rapoartele
CREATE POLICY "SuperAdmins can delete all reports" ON bear_reports
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'superadmin'
    )
  );

-- Funcție pentru actualizarea automată a câmpului updated_at
CREATE TRIGGER update_bear_reports_updated_at
  BEFORE UPDATE ON bear_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index pentru performanță
CREATE INDEX idx_bear_reports_user_id ON bear_reports(user_id);
CREATE INDEX idx_bear_reports_location ON bear_reports(latitude, longitude);
CREATE INDEX idx_bear_reports_report_time ON bear_reports(report_time);
CREATE INDEX idx_bear_reports_created_at ON bear_reports(created_at);

-- Comentarii pentru documentație
COMMENT ON TABLE bear_reports IS 'Tabela pentru stocarea rapoartelor de observare a urșilor';
COMMENT ON COLUMN bear_reports.id IS 'ID-ul unic al raportului';
COMMENT ON COLUMN bear_reports.user_id IS 'ID-ul utilizatorului care a făcut raportul';
COMMENT ON COLUMN bear_reports.latitude IS 'Latitudinea locației unde a fost observat ursul';
COMMENT ON COLUMN bear_reports.longitude IS 'Longitudinea locației unde a fost observat ursul';
COMMENT ON COLUMN bear_reports.user_name IS 'Numele utilizatorului (copiat din profil la momentul raportării)';
COMMENT ON COLUMN bear_reports.phone_number IS 'Numărul de telefon al utilizatorului (copiat din profil)';
COMMENT ON COLUMN bear_reports.blood_type IS 'Grupa sanguină a utilizatorului (copiată din profil)';
COMMENT ON COLUMN bear_reports.observed_behavior IS 'Comportamentul observat al ursului (opțional)';
COMMENT ON COLUMN bear_reports.report_time IS 'Timpul când a fost făcut raportul';
COMMENT ON COLUMN bear_reports.created_at IS 'Data și ora creării înregistrării';
COMMENT ON COLUMN bear_reports.updated_at IS 'Data și ora ultimei actualizări';