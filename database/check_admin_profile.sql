-- =========================================================
-- CHECK & SET ADMIN USER PROFILE
-- =========================================================
-- Run this to ensure your user has admin role
-- Replace 'YOUR_EMAIL@example.com' with your actual email
-- =========================================================

-- Step 1: First, find your user ID
SELECT id, email FROM auth.users WHERE email = 'YOUR_EMAIL@example.com';

-- Step 2: Check if you have a profile
SELECT * FROM user_profiles WHERE email = 'YOUR_EMAIL@example.com';

-- Step 3: If no profile exists, create one (copy your user ID from step 1)
-- Uncomment and run if needed:
-- INSERT INTO user_profiles (id, email, full_name, role)
-- VALUES ('YOUR_USER_ID_FROM_STEP_1', 'YOUR_EMAIL@example.com', 'Admin Name', 'admin');

-- Step 4: If profile exists but wrong role, update it:
-- UPDATE user_profiles SET role = 'admin' WHERE email = 'YOUR_EMAIL@example.com';
