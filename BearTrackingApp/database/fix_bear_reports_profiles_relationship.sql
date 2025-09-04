-- Fix the relationship between bear_reports and profiles tables
-- This script adds a foreign key constraint to enable proper joins in Supabase
-- and updates the role system to match the application expectations

-- 1. First, let's add a foreign key constraint from bear_reports.user_id to profiles.id
-- Since both reference auth.users(id), we can create this relationship
ALTER TABLE bear_reports 
ADD CONSTRAINT bear_reports_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- 2. Add an index for better performance on joins
CREATE INDEX IF NOT EXISTS idx_bear_reports_user_id_profiles ON bear_reports(user_id);

-- 3. Update the role system to support 'basic' and 'authority' roles as expected by the app
-- First, drop the existing role constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

-- Add the new role constraint with the correct values
ALTER TABLE profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('basic', 'authority', 'user', 'admin', 'superadmin'));

-- 4. Add the request_authority column that the app expects
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS request_authority TEXT DEFAULT 'Nu' CHECK (request_authority IN ('Da', 'Nu'));

-- 5. Update existing records to use the new role system
-- Map 'user' to 'basic' and 'admin'/'superadmin' to 'authority'
UPDATE profiles 
SET role = CASE 
    WHEN role = 'user' THEN 'basic'
    WHEN role IN ('admin', 'superadmin') THEN 'authority'
    ELSE role
END
WHERE role IN ('user', 'admin', 'superadmin');

-- 6. Update RLS policies to allow ALL authenticated users to view all reports
-- Remove old restrictive policies
DROP POLICY IF EXISTS "Users can view own reports" ON bear_reports;
DROP POLICY IF EXISTS "Authority users can view all reports with profiles" ON bear_reports;
DROP POLICY IF EXISTS "Admins can view all reports" ON bear_reports;
DROP POLICY IF EXISTS "Authority can view all reports" ON bear_reports;

-- Create new policy that allows all authenticated users to view all reports
CREATE POLICY "All users can view all reports" ON bear_reports
  FOR SELECT USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid()
    )
  );

-- 7. Update other policies - keep user ownership for modifications
-- Users can still only update their own reports
DROP POLICY IF EXISTS "Admins can update all reports" ON bear_reports;
DROP POLICY IF EXISTS "Authority can update all reports" ON bear_reports;
CREATE POLICY "Users can update own reports" ON bear_reports
  FOR UPDATE USING (auth.uid() = user_id);

-- Users can still only delete their own reports  
DROP POLICY IF EXISTS "SuperAdmins can delete all reports" ON bear_reports;
DROP POLICY IF EXISTS "Authority can delete all reports" ON bear_reports;
CREATE POLICY "Users can delete own reports" ON bear_reports
  FOR DELETE USING (auth.uid() = user_id);

-- 8. Update profiles policies - allow authority users to view all profiles, basic users only their own
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Authority can view all profiles" ON profiles;
DROP POLICY IF EXISTS "All users can view all profiles" ON profiles;

-- Authority users can view all profiles (needed for reports with personal data)
CREATE POLICY "Authority can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'authority'
        )
    );

-- Basic users can only view their own profile
CREATE POLICY "Basic users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

-- 9. Comments for documentation
COMMENT ON CONSTRAINT bear_reports_user_id_fkey ON bear_reports IS 'Foreign key relationship to profiles table for joining user information';
COMMENT ON COLUMN profiles.request_authority IS 'Whether the user has requested authority privileges: Da or Nu';

-- 10. Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_profiles_request_authority ON profiles(request_authority);

-- Success message
SELECT 'Database schema updated successfully! Foreign key relationship created and role system aligned with application expectations.' as message;