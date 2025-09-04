const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NjM5NDAyMiwiZXhwIjoyMDcxOTcwMDIyfQ.M3VL36ET4gJNLkfhg8fS3p';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupAnnouncementsTable() {
  console.log('🔧 Setting up announcements table...');
  
  try {
    // Verifică dacă tabela există
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'announcements');

    if (tablesError) {
      console.error('❌ Error checking if table exists:', tablesError);
      return;
    }

    if (tables && tables.length > 0) {
      console.log('✅ Announcements table already exists');
    } else {
      console.log('📝 Creating announcements table...');
      
      // Creează tabela
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          -- Creează tabela de anunțuri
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
        `
      });

      if (createError) {
        console.error('❌ Error creating table:', createError);
        return;
      }

      console.log('✅ Announcements table created successfully');
    }

    // Verifică politicile RLS
    console.log('🔒 Setting up RLS policies...');
    
    const { error: policiesError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Șterge politicile existente dacă există
        DROP POLICY IF EXISTS "Anyone can read announcements" ON public.announcements;
        DROP POLICY IF EXISTS "Authority users can create announcements" ON public.announcements;
        DROP POLICY IF EXISTS "Authors can delete own announcements" ON public.announcements;
        DROP POLICY IF EXISTS "Authors can update own announcements" ON public.announcements;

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
      `
    });

    if (policiesError) {
      console.error('❌ Error setting up policies:', policiesError);
      return;
    }

    console.log('✅ RLS policies set up successfully');

    // Test basic functionality
    console.log('🧪 Testing basic functionality...');
    
    const { data: testData, error: testError } = await supabase
      .from('announcements')
      .select('count')
      .limit(1);

    if (testError) {
      console.error('❌ Error testing table access:', testError);
      return;
    }

    console.log('✅ Announcements table is working correctly');
    console.log('🎉 Setup completed successfully!');

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Rulează setup-ul
setupAnnouncementsTable();