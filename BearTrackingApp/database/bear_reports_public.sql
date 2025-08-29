-- Creează view-ul pentru rapoartele publice (fără informații personale)
CREATE OR REPLACE VIEW bear_reports_public AS
SELECT 
  id,
  latitude,
  longitude,
  observed_behavior,
  report_time
FROM bear_reports
ORDER BY report_time DESC;

-- Permite accesul public la view
ALTER VIEW bear_reports_public OWNER TO postgres;
GRANT SELECT ON bear_reports_public TO anon;
GRANT SELECT ON bear_reports_public TO authenticated;

-- Creează funcția RPC pentru obținerea rapoartelor publice
CREATE OR REPLACE FUNCTION get_bear_reports_public(since timestamp with time zone DEFAULT NULL)
RETURNS TABLE (
  id UUID,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  observed_behavior TEXT,
  report_time TIMESTAMP WITH TIME ZONE
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Returnează toate rapoartele publice sau doar cele după o anumită dată
  IF since IS NULL THEN
    RETURN QUERY
    SELECT 
      br.id,
      br.latitude,
      br.longitude,
      br.observed_behavior,
      br.report_time
    FROM bear_reports br
    ORDER BY br.report_time DESC
    LIMIT 1000; -- Limitează la 1000 de rapoarte pentru performanță
  ELSE
    RETURN QUERY
    SELECT 
      br.id,
      br.latitude,
      br.longitude,
      br.observed_behavior,
      br.report_time
    FROM bear_reports br
    WHERE br.report_time > since
    ORDER BY br.report_time DESC
    LIMIT 1000;
  END IF;
END;
$$;

-- Permite accesul public la funcție
GRANT EXECUTE ON FUNCTION get_bear_reports_public(timestamp with time zone) TO anon;
GRANT EXECUTE ON FUNCTION get_bear_reports_public(timestamp with time zone) TO authenticated;

-- Comentarii pentru documentație
COMMENT ON VIEW bear_reports_public IS 'View public pentru rapoartele de urși (fără informații personale)';
COMMENT ON FUNCTION get_bear_reports_public(timestamp with time zone) IS 'Funcție pentru obținerea rapoartelor publice de urși';

-- Mesaj de confirmare
SELECT 'View-ul și funcția pentru rapoartele publice au fost create cu succes!' as message;