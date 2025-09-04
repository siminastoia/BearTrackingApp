-- Setup pentru tabela de anunțuri
-- Acest script configurează tabela announcements cu relațiile și politicile necesare

-- Creează tabela de anunțuri (dacă nu există deja)
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 180),
  body TEXT NOT NULL CHECK (length(body) >= 1),
  pinned BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Activează Row Level Security
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Indexuri pentru performanță
CREATE INDEX IF NOT EXISTS idx_announcements_published_at ON public.announcements (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_author ON public.announcements (author_id);
CREATE INDEX IF NOT EXISTS idx_announcements_pinned ON public.announcements (pinned, published_at DESC);

-- Politici RLS pentru anunțuri

-- Toți utilizatorii autentificați pot citi anunțurile
CREATE POLICY "Anyone can read announcements" ON public.announcements
  FOR SELECT USING (auth.role() = 'authenticated');

-- Doar utilizatorii cu rol 'authority' pot crea anunțuri
CREATE POLICY "Authority users can create announcements" ON public.announcements
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Doar autorii pot șterge propriile anunțuri (și doar dacă sunt authority)
CREATE POLICY "Authors can delete own announcements" ON public.announcements
  FOR DELETE USING (
    auth.uid() = author_id AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Doar autorii pot actualiza propriile anunțuri (și doar dacă sunt authority)
CREATE POLICY "Authors can update own announcements" ON public.announcements
  FOR UPDATE USING (
    auth.uid() = author_id AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'authority'
    )
  );

-- Comentarii pentru documentație
COMMENT ON TABLE public.announcements IS 'Tabela pentru stocarea anunțurilor create de autoritățile locale';
COMMENT ON COLUMN public.announcements.id IS 'ID-ul unic al anunțului';
COMMENT ON COLUMN public.announcements.author_id IS 'ID-ul autorului anunțului (referință la profiles.id)';
COMMENT ON COLUMN public.announcements.title IS 'Titlul anunțului (max 180 caractere)';
COMMENT ON COLUMN public.announcements.body IS 'Conținutul anunțului';
COMMENT ON COLUMN public.announcements.pinned IS 'Indică dacă anunțul este important (pinned)';
COMMENT ON COLUMN public.announcements.published_at IS 'Data și ora publicării anunțului';