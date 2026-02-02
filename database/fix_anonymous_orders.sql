-- =========================================================
-- COMPLETE FIX: ALL RLS POLICIES FOR COQ MAGIC
-- =========================================================
-- This script resets ALL RLS policies for the entire app.
-- It fixes both anonymous order creation AND authenticated data access.
--
-- RUN THIS IN: Supabase Dashboard > SQL Editor
-- =========================================================

-- ========== STEP 1: DROP ALL POLICIES ==========
DO $$
DECLARE
    pol RECORD;
    tables TEXT[] := ARRAY['orders', 'user_profiles', 'contact_messages', 'reservations', 'menu_items', 'customers', 'delivery_zones'];
    t TEXT;
BEGIN
    FOREACH t IN ARRAY tables
    LOOP
        FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = t
        LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, t);
            RAISE NOTICE 'Dropped policy % on %', pol.policyname, t;
        END LOOP;
    END LOOP;
END $$;

-- ========== STEP 2: CONFIGURE RLS ==========
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;

-- ========== STEP 3: ORDERS POLICIES ==========
-- Anyone can INSERT orders (anonymous checkout)
CREATE POLICY "orders_insert_public" ON orders FOR INSERT WITH CHECK (true);
-- Authenticated users can SELECT orders
CREATE POLICY "orders_select_auth" ON orders FOR SELECT USING (auth.uid() IS NOT NULL);
-- Authenticated users can UPDATE orders
CREATE POLICY "orders_update_auth" ON orders FOR UPDATE USING (auth.uid() IS NOT NULL);
-- Authenticated users can DELETE orders
CREATE POLICY "orders_delete_auth" ON orders FOR DELETE USING (auth.uid() IS NOT NULL);

-- ========== STEP 4: USER_PROFILES POLICIES ==========
-- Authenticated users can view all profiles
CREATE POLICY "profiles_select_auth" ON user_profiles FOR SELECT USING (auth.uid() IS NOT NULL);
-- Users can update their own profile
CREATE POLICY "profiles_update_own" ON user_profiles FOR UPDATE USING (auth.uid() = id);
-- Users can insert their own profile (on signup)
CREATE POLICY "profiles_insert_own" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ========== STEP 5: CONTACT_MESSAGES POLICIES ==========
-- Anyone can send messages
CREATE POLICY "messages_insert_public" ON contact_messages FOR INSERT WITH CHECK (true);
-- Authenticated users can view messages
CREATE POLICY "messages_select_auth" ON contact_messages FOR SELECT USING (auth.uid() IS NOT NULL);
-- Authenticated users can update messages
CREATE POLICY "messages_update_auth" ON contact_messages FOR UPDATE USING (auth.uid() IS NOT NULL);

-- ========== STEP 6: RESERVATIONS POLICIES ==========
-- Anyone can make reservations
CREATE POLICY "reservations_insert_public" ON reservations FOR INSERT WITH CHECK (true);
-- Authenticated users can view reservations
CREATE POLICY "reservations_select_auth" ON reservations FOR SELECT USING (auth.uid() IS NOT NULL);
-- Authenticated users can update reservations
CREATE POLICY "reservations_update_auth" ON reservations FOR UPDATE USING (auth.uid() IS NOT NULL);

-- ========== STEP 7: MENU_ITEMS POLICIES ==========
-- Anyone can view menu
CREATE POLICY "menu_select_public" ON menu_items FOR SELECT USING (true);
-- Authenticated users can manage menu
CREATE POLICY "menu_insert_auth" ON menu_items FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "menu_update_auth" ON menu_items FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "menu_delete_auth" ON menu_items FOR DELETE USING (auth.uid() IS NOT NULL);

-- ========== STEP 8: CUSTOMERS POLICIES ==========
-- Anyone can register as customer
CREATE POLICY "customers_insert_public" ON customers FOR INSERT WITH CHECK (true);
-- Authenticated users can view customers
CREATE POLICY "customers_select_auth" ON customers FOR SELECT USING (auth.uid() IS NOT NULL);
-- Authenticated users can update customers
CREATE POLICY "customers_update_auth" ON customers FOR UPDATE USING (auth.uid() IS NOT NULL);

-- ========== STEP 9: DELIVERY_ZONES POLICIES ==========
-- Anyone can view zones
CREATE POLICY "zones_select_public" ON delivery_zones FOR SELECT USING (true);

-- ========== STEP 10: GRANT PERMISSIONS ==========
-- Anonymous users
GRANT SELECT ON menu_items TO anon;
GRANT SELECT ON delivery_zones TO anon;
GRANT INSERT ON orders TO anon;
GRANT INSERT ON customers TO anon;
GRANT INSERT ON reservations TO anon;
GRANT INSERT ON contact_messages TO anon;

-- Authenticated users
GRANT SELECT, INSERT, UPDATE ON user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON contact_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON reservations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON menu_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON customers TO authenticated;
GRANT SELECT ON delivery_zones TO authenticated;

-- ========== VERIFICATION ==========
SELECT 'SUCCESS! Policies created for all tables:' as status;
SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
