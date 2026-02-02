-- =========================================================
-- FIX: ALLOW ANONYMOUS ORDERS + ENABLE REALTIME
-- =========================================================
-- Run this in Supabase Dashboard > SQL Editor
-- =========================================================

-- 1. Drop existing problematic policies on orders
DROP POLICY IF EXISTS "insert_orders" ON orders;
DROP POLICY IF EXISTS "select_orders" ON orders;
DROP POLICY IF EXISTS "update_orders" ON orders;
DROP POLICY IF EXISTS "delete_orders" ON orders;
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can view orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can update orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can delete orders" ON orders;

-- 2. Enable RLS on orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- 3. Create correct policies
-- ANYONE (including anonymous) can INSERT orders
CREATE POLICY "anon_insert_orders" ON orders
    FOR INSERT WITH CHECK (true);

-- Authenticated users can SELECT orders
CREATE POLICY "auth_select_orders" ON orders
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Authenticated users can UPDATE orders
CREATE POLICY "auth_update_orders" ON orders
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Authenticated users can DELETE orders
CREATE POLICY "auth_delete_orders" ON orders
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- 4. Grant permissions to roles
REVOKE ALL ON orders FROM anon, authenticated;
GRANT INSERT ON orders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;

-- 5. Enable REALTIME for orders table (needed for notification sounds)
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- =========================================================
-- Verify the policies
-- =========================================================
SELECT tablename, policyname, cmd, roles 
FROM pg_policies 
WHERE tablename = 'orders';

-- =========================================================
-- DONE! Anonymous users can now create orders.
-- Realtime is enabled for order notifications.
-- =========================================================
