-- Adaugă coloana report_status la tabela bear_reports
-- Aceasta va fi vizibilă și modificabilă doar pentru utilizatorii cu rol 'authority'

-- Creează tipul ENUM pentru statusul raportului
CREATE TYPE report_status_enum AS ENUM ('new', 'in_progress', 'closed');

-- Adaugă coloana report_status cu valoarea implicită 'new'
ALTER TABLE bear_reports 
ADD COLUMN report_status report_status_enum DEFAULT 'new' NOT NULL;

-- Adaugă index pentru performanță
CREATE INDEX idx_bear_reports_status ON bear_reports(report_status);

-- Adaugă politică pentru a permite autorităților să actualizeze statusul rapoartelor
CREATE POLICY "Authorities can update report status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Comentariu pentru documentație
COMMENT ON COLUMN bear_reports.report_status IS 'Statusul raportului (new, in_progress, closed) - vizibil și modificabil doar pentru autorități';