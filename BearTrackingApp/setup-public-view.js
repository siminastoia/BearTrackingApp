// Script pentru a crea view-ul și funcția pentru rapoartele publice în noul proiect Supabase
console.log('🔧 Setting up bear_reports_public view and function...');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupPublicView() {
  try {
    console.log('🔍 Creating bear_reports_public view...');
    
    // Creează view-ul pentru rapoartele publice
    const viewSQL = `
      CREATE OR REPLACE VIEW bear_reports_public AS
      SELECT 
        id,
        latitude,
        longitude,
        observed_behavior,
        report_time
      FROM bear_reports
      ORDER BY report_time DESC;
    `;
    
    const { data: viewResult, error: viewError } = await supabase.rpc('exec_sql', {
      sql: viewSQL
    });
    
    if (viewError) {
      console.log('⚠️  View creation failed, trying alternative method...');
      console.log('Error:', viewError.message);
      
      // Încearcă să testeze dacă view-ul există deja
      const { data: testView, error: testError } = await supabase
        .from('bear_reports_public')
        .select('*')
        .limit(1);
        
      if (testError) {
        console.log('❌ View does not exist and cannot be created via RPC');
        console.log('📝 You need to run the SQL manually in Supabase Dashboard:');
        console.log('   1. Go to https://supabase.com/dashboard/project/qilhopghpvzybejzktlv/sql');
        console.log('   2. Copy and paste the content from database/bear_reports_public.sql');
        console.log('   3. Run the SQL script');
      } else {
        console.log('✅ View already exists and is accessible');
      }
    } else {
      console.log('✅ View created successfully');
    }
    
    console.log('🔍 Testing bear_reports_public view access...');
    const { data: publicViewTest, error: publicViewError } = await supabase
      .from('bear_reports_public')
      .select('*')
      .limit(1);
    
    if (publicViewError) {
      console.log('⚠️  bear_reports_public view issue:', publicViewError.message);
    } else {
      console.log('✅ bear_reports_public view accessible');
    }
    
    console.log('🔍 Testing get_bear_reports_public RPC function...');
    const { data: rpcTest, error: rpcError } = await supabase
      .rpc('get_bear_reports_public');
    
    if (rpcError) {
      console.log('⚠️  get_bear_reports_public RPC function issue:', rpcError.message);
      console.log('📝 You need to create this function manually in Supabase Dashboard');
    } else {
      console.log('✅ get_bear_reports_public RPC function working');
      console.log('📊 Returned', rpcTest ? rpcTest.length : 0, 'reports');
    }
    
  } catch (error) {
    console.error('❌ Setup error:', error.message);
  }
}

setupPublicView();