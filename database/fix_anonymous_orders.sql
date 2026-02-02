-- =========================================================
-- DEFINITIVE FIX: ANONYMOUS ORDER CREATION
-- =========================================================
-- This script uses dynamic SQL to drop ALL policies first,
-- then creates clean policies that allow anonymous inserts.
--
-- RUN THIS IN: Supabase Dashboard > SQL Editor
-- =========================================================

-- STEP 1: Drop ALL policies on orders table using dynamic SQL
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'orders'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON orders', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
END $$;

-- STEP 2: Ensure RLS is enabled
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- STEP 3: Create new policies with unique timestamp-based names
-- This prevents "already exists" errors

-- ANYONE can INSERT (anonymous and authenticated)
CREATE POLICY "orders_insert_anyone_v2" ON orders
    FOR INSERT WITH CHECK (true);

-- Authenticated users can SELECT
CREATE POLICY "orders_select_auth_v2" ON orders
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Authenticated users can UPDATE
CREATE POLICY "orders_update_auth_v2" ON orders
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Authenticated users can DELETE
CREATE POLICY "orders_delete_auth_v2" ON orders
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- STEP 4: Grant table-level permissions
REVOKE ALL ON orders FROM anon, authenticated;
GRANT INSERT ON orders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;

-- STEP 5: Verify
SELECT 'SUCCESS! New policies created:' as status;
SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'orders';

-- =========================================================
-- DONE! Anonymous users should now be able to create orders.
-- =========================================================
