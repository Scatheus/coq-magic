-- Run this in Supabase SQL Editor to make a user an admin.
-- Replace the_email with the user's email (e.g. 'coqmagic.dev@gmail.com').
-- After running: have the user SIGN OUT and SIGN IN again so the JWT is reissued with user_role.

DO $$
DECLARE
  uid uuid;
  the_email text := 'coqmagic.dev@gmail.com';  -- change if needed
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = the_email;
  IF uid IS NULL THEN
    RAISE NOTICE 'No auth user with email %. Create the user in Dashboard first.', the_email;
    RETURN;
  END IF;

  -- 1) user_profiles (used by frontend when RLS allows, or as fallback)
  INSERT INTO public.user_profiles (id, email, role, created_at, updated_at)
  VALUES (uid, the_email, 'admin', NOW(), NOW())
  ON CONFLICT (id) DO UPDATE SET role = 'admin', email = the_email, updated_at = NOW();

  -- If your table has UNIQUE(email) instead of/in addition to PK(id), use this variant:
  -- ON CONFLICT (email) DO UPDATE SET role = 'admin', updated_at = NOW();

  -- 2) Put role in JWT so frontend sees it after re-login (app_metadata.user_role)
  UPDATE auth.users
  SET raw_app_meta_data = jsonb_set(
    COALESCE(raw_app_meta_data, '{}'::jsonb),
    '{user_role}',
    '"admin"',
    true
  )
  WHERE id = uid;

  RAISE NOTICE 'User % is now admin (id: %). Ask them to SIGN OUT and SIGN IN again.', the_email, uid;
END $$;
