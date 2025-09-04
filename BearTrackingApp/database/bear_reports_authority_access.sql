-- Script pentru actualizarea politicilor RLS pentru a permite utilizatorilor cu rol 'authority' să vadă toate rapoartele

-- Șterge politica existentă pentru admini
DROP POLICY IF EXISTS "Admins can view all reports" ON bear_reports;
DROP POLICY IF EXISTS "Admins can update all reports" ON bear_reports;

-- Creează politică pentru a permite utilizatorilor cu rol 'authority' să vadă toate rapoartele
CREATE POLICY "Authority users can view all reports" ON bear_reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Creează politică pentru a permite utilizatorilor cu rol 'authority' să actualizeze toate rapoartele
CREATE POLICY "Authority users can update all reports" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Creează politică pentru a permite utilizatorilor cu rol 'authority' să șteargă toate rapoartele
CREATE POLICY "Authority users can delete all reports" ON bear_reports
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Comentarii pentru documentație
COMMENT ON POLICY "Authority users can view all reports" ON bear_reports IS 'Permite utilizatorilor cu rol authority să vadă toate rapoartele';
COMMENT ON POLICY "Authority users can update all reports" ON bear_reports IS 'Permite utilizatorilor cu rol authority să actualizeze toate rapoartele';
COMMENT ON POLICY "Authority users can delete all reports" ON bear_reports IS 'Permite utilizatorilor cu rol authority să șteargă toate rapoartele';

-- Mesaj de confirmare
SELECT 'Politicile RLS pentru utilizatorii cu rol authority au fost actualizate cu succes!' as message;