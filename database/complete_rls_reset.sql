-- =========================================================
-- COMPLETE RLS RESET - DROP ALL POLICIES BY NAME
-- =========================================================
-- This script uses dynamic SQL to drop ALL policies on each table,
-- regardless of their names. Then re-creates clean, simple policies.
-- 
-- RUN THIS IN: Supabase Dashboard > SQL Editor
-- =========================================================

-- =========================================================
-- STEP 1: DROP ALL POLICIES ON ALL TABLES
-- Using a function to dynamically drop every policy
-- =========================================================

DO $$
DECLARE
    pol RECORD;
BEGIN
    -- Drop all policies on user_profiles
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'user_profiles'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON user_profiles', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on contact_messages
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'contact_messages'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON contact_messages', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on reservations
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'reservations'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON reservations', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on orders
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'orders'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON orders', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on menu_items
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'menu_items'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON menu_items', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on customers
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'customers'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON customers', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on delivery_zones
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'delivery_zones'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON delivery_zones', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
    
    -- Drop all policies on order_status_history
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'order_status_history'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON order_status_history', pol.policyname);
        RAISE NOTICE 'Dropped policy: %', pol.policyname;
    END LOOP;
END $$;

-- =========================================================
-- STEP 2: ENABLE RLS ON ALL TABLES
-- =========================================================

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- STEP 3: CREATE SIMPLE, NON-RECURSIVE POLICIES
-- =========================================================

-- USER_PROFILES - Simple policies
CREATE POLICY "select_profiles" ON user_profiles
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "update_own_profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "insert_own_profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- CONTACT_MESSAGES - Public insert, authenticated access
CREATE POLICY "insert_messages" ON contact_messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "select_messages" ON contact_messages
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "update_messages" ON contact_messages
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- RESERVATIONS - Public insert, authenticated access
CREATE POLICY "insert_reservations" ON reservations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "select_reservations" ON reservations
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "update_reservations" ON reservations
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- ORDERS - Public insert, authenticated access
CREATE POLICY "insert_orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "select_orders" ON orders
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "update_orders" ON orders
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "delete_orders" ON orders
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- MENU_ITEMS - Public read, authenticated manage
CREATE POLICY "select_menu" ON menu_items
    FOR SELECT USING (true);

CREATE POLICY "insert_menu" ON menu_items
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "update_menu" ON menu_items
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "delete_menu" ON menu_items
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- CUSTOMERS - Public insert, authenticated access
CREATE POLICY "insert_customers" ON customers
    FOR INSERT WITH CHECK (true);

CREATE POLICY "select_customers" ON customers
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "update_customers" ON customers
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- DELIVERY_ZONES - Public read
CREATE POLICY "select_zones" ON delivery_zones
    FOR SELECT USING (true);

-- ORDER_STATUS_HISTORY - Authenticated only
CREATE POLICY "select_history" ON order_status_history
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "insert_history" ON order_status_history
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- =========================================================
-- STEP 4: GRANT PERMISSIONS TO ROLES
-- =========================================================

-- Revoke all first to start clean
REVOKE ALL ON user_profiles FROM anon, authenticated;
REVOKE ALL ON contact_messages FROM anon, authenticated;
REVOKE ALL ON reservations FROM anon, authenticated;
REVOKE ALL ON orders FROM anon, authenticated;
REVOKE ALL ON menu_items FROM anon, authenticated;
REVOKE ALL ON customers FROM anon, authenticated;
REVOKE ALL ON delivery_zones FROM anon, authenticated;
REVOKE ALL ON order_status_history FROM anon, authenticated;

-- Grant to anonymous (public website visitors)
GRANT SELECT ON menu_items TO anon;
GRANT SELECT ON delivery_zones TO anon;
GRANT INSERT ON orders TO anon;
GRANT INSERT ON customers TO anon;
GRANT INSERT ON reservations TO anon;
GRANT INSERT ON contact_messages TO anon;

-- Grant to authenticated (logged-in users)
GRANT SELECT, UPDATE, INSERT ON user_profiles TO authenticated;
GRANT SELECT, INSERT ON contact_messages TO authenticated;
GRANT SELECT, UPDATE ON contact_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON reservations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT ON menu_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON menu_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON customers TO authenticated;
GRANT SELECT ON delivery_zones TO authenticated;
GRANT SELECT, INSERT ON order_status_history TO authenticated;

-- =========================================================
-- STEP 5: VERIFY POLICIES
-- =========================================================

-- This will show all current policies
SELECT tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- =========================================================
-- DONE! All RLS policies have been completely reset.
-- =========================================================
