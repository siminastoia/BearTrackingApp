-- Adaugă coloana report_status la tabela bear_reports
-- Aceasta va fi vizibilă și modificabilă doar pentru utilizatorii cu rol 'authority'

-- Verifică dacă tipul ENUM există deja, dacă nu îl creează
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status_enum') THEN
        CREATE TYPE report_status_enum AS ENUM ('new', 'in_progress', 'closed');
    END IF;
END $$;

-- Verifică dacă coloana există deja, dacă nu o adaugă
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'bear_reports' AND column_name = 'report_status') THEN
        ALTER TABLE bear_reports 
        ADD COLUMN report_status report_status_enum DEFAULT 'new' NOT NULL;
    END IF;
END $$;

-- Adaugă index pentru performanță (doar dacă nu există deja)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_bear_reports_status') THEN
        CREATE INDEX idx_bear_reports_status ON bear_reports(report_status);
    END IF;
END $$;

-- Șterge politica existentă dacă există
DROP POLICY IF EXISTS "Authorities can update report status" ON bear_reports;

-- Adaugă politică pentru a permite autorităților să actualizeze statusul rapoartelor
CREATE POLICY "Authorities can update report status" ON bear_reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'authority'
    )
  );

-- Adaugă politică pentru a permite tuturor să citească statusul (dacă nu există deja)
DROP POLICY IF EXISTS "Everyone can read report status" ON bear_reports;
CREATE POLICY "Everyone can read report status" ON bear_reports
  FOR SELECT USING (true);

-- Actualizează toate rapoartele existente să aibă statusul 'new' dacă nu au unul setat
UPDATE bear_reports SET report_status = 'new' WHERE report_status IS NULL;

-- Comentariu pentru documentație
COMMENT ON COLUMN bear_reports.report_status IS 'Statusul raportului (new, in_progress, closed) - vizibil și modificabil doar pentru autorități';