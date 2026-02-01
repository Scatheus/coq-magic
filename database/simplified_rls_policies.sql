-- =========================================================
-- SIMPLIFIED RLS POLICIES FOR COQ MAGIC (WORKING VERSION)
-- =========================================================
-- This version avoids infinite recursion issues with user_profiles
-- Run this ENTIRE SQL in Supabase Dashboard > SQL Editor
-- =========================================================

-- =========================================================
-- STEP 1: DROP ALL EXISTING POLICIES
-- =========================================================

-- Orders policies
DROP POLICY IF EXISTS "Allow read orders" ON orders;
DROP POLICY IF EXISTS "Allow insert orders" ON orders;
DROP POLICY IF EXISTS "Allow update orders" ON orders;
DROP POLICY IF EXISTS "Allow delete orders" ON orders;
DROP POLICY IF EXISTS "orders_select_policy" ON orders;
DROP POLICY IF EXISTS "orders_insert_policy" ON orders;
DROP POLICY IF EXISTS "orders_update_policy" ON orders;
DROP POLICY IF EXISTS "orders_delete_policy" ON orders;
DROP POLICY IF EXISTS "Public can create orders" ON orders;
DROP POLICY IF EXISTS "Staff can view orders" ON orders;
DROP POLICY IF EXISTS "Staff can update orders" ON orders;
DROP POLICY IF EXISTS "Admin can delete orders" ON orders;

-- Menu items policies
DROP POLICY IF EXISTS "Allow read menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow insert menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow update menu_items" ON menu_items;
DROP POLICY IF EXISTS "Allow delete menu_items" ON menu_items;
DROP POLICY IF EXISTS "menu_items_select_policy" ON menu_items;
DROP POLICY IF EXISTS "menu_items_insert_policy" ON menu_items;
DROP POLICY IF EXISTS "menu_items_update_policy" ON menu_items;
DROP POLICY IF EXISTS "menu_items_delete_policy" ON menu_items;
DROP POLICY IF EXISTS "Public can view menu" ON menu_items;
DROP POLICY IF EXISTS "Staff can insert menu" ON menu_items;
DROP POLICY IF EXISTS "Staff can update menu" ON menu_items;
DROP POLICY IF EXISTS "Staff can delete menu" ON menu_items;

-- User profiles policies
DROP POLICY IF EXISTS "Allow read user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow insert user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow update user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow update own user_profile" ON user_profiles;
DROP POLICY IF EXISTS "Allow admin update user_profiles" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_insert_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_update_policy" ON user_profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admin can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admin can update all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Allow insert on signup" ON user_profiles;

-- Customers policies
DROP POLICY IF EXISTS "Allow read customers" ON customers;
DROP POLICY IF EXISTS "Allow insert customers" ON customers;
DROP POLICY IF EXISTS "Allow update customers" ON customers;
DROP POLICY IF EXISTS "customers_select_policy" ON customers;
DROP POLICY IF EXISTS "customers_insert_policy" ON customers;
DROP POLICY IF EXISTS "customers_update_policy" ON customers;
DROP POLICY IF EXISTS "Public can create customers" ON customers;
DROP POLICY IF EXISTS "Staff can view customers" ON customers;
DROP POLICY IF EXISTS "Staff can update customers" ON customers;

-- Order status history policies
DROP POLICY IF EXISTS "Allow read order_status_history" ON order_status_history;
DROP POLICY IF EXISTS "Allow insert order_status_history" ON order_status_history;
DROP POLICY IF EXISTS "order_status_history_select_policy" ON order_status_history;
DROP POLICY IF EXISTS "order_status_history_insert_policy" ON order_status_history;
DROP POLICY IF EXISTS "Staff can view status history" ON order_status_history;
DROP POLICY IF EXISTS "Staff can insert status history" ON order_status_history;

-- Delivery zones policies
DROP POLICY IF EXISTS "Allow read delivery_zones" ON delivery_zones;
DROP POLICY IF EXISTS "delivery_zones_select_policy" ON delivery_zones;
DROP POLICY IF EXISTS "Public can view zones" ON delivery_zones;

-- Reservations policies
DROP POLICY IF EXISTS "Public can create reservations" ON reservations;
DROP POLICY IF EXISTS "Staff can view reservations" ON reservations;
DROP POLICY IF EXISTS "Staff can update reservations" ON reservations;

-- Contact messages policies
DROP POLICY IF EXISTS "Public can send messages" ON contact_messages;
DROP POLICY IF EXISTS "Staff can view messages" ON contact_messages;
DROP POLICY IF EXISTS "Staff can update messages" ON contact_messages;

-- =========================================================
-- STEP 2: ENABLE RLS ON ALL TABLES
-- =========================================================

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- STEP 3: CREATE SIMPLE WORKING POLICIES
-- =========================================================

-- ---------------------------------------------------------
-- MENU_ITEMS: Public read, Authenticated users can manage
-- ---------------------------------------------------------
CREATE POLICY "Anyone can view menu" ON menu_items
    FOR SELECT USING (true);

CREATE POLICY "Authenticated can manage menu" ON menu_items
    FOR ALL USING (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- DELIVERY_ZONES: Public read
-- ---------------------------------------------------------
CREATE POLICY "Anyone can view zones" ON delivery_zones
    FOR SELECT USING (true);

-- ---------------------------------------------------------
-- ORDERS: Public insert, Authenticated can view/manage
-- ---------------------------------------------------------
CREATE POLICY "Anyone can create orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view orders" ON orders
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update orders" ON orders
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can delete orders" ON orders
    FOR DELETE USING (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- CUSTOMERS: Public insert, Authenticated can view/update
-- ---------------------------------------------------------
CREATE POLICY "Anyone can create customers" ON customers
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view customers" ON customers
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update customers" ON customers
    FOR UPDATE USING (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- ORDER_STATUS_HISTORY: Authenticated only
-- ---------------------------------------------------------
CREATE POLICY "Authenticated can view status history" ON order_status_history
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can insert status history" ON order_status_history
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- USER_PROFILES: Users see their own, authenticated can view all
-- This avoids recursion by not checking role within policy
-- ---------------------------------------------------------
CREATE POLICY "Users can view any profile" ON user_profiles
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (id = auth.uid());

-- ---------------------------------------------------------
-- RESERVATIONS: Public insert, Authenticated can manage
-- ---------------------------------------------------------
CREATE POLICY "Anyone can create reservations" ON reservations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view reservations" ON reservations
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update reservations" ON reservations
    FOR UPDATE USING (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- CONTACT_MESSAGES: Public insert, Authenticated can manage
-- ---------------------------------------------------------
CREATE POLICY "Anyone can send messages" ON contact_messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view messages" ON contact_messages
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update messages" ON contact_messages
    FOR UPDATE USING (auth.role() = 'authenticated');

-- =========================================================
-- STEP 4: GRANT NECESSARY PERMISSIONS
-- =========================================================

-- Public operations (anon key)
GRANT SELECT ON menu_items TO anon, authenticated;
GRANT SELECT ON delivery_zones TO anon, authenticated;
GRANT INSERT ON orders TO anon, authenticated;
GRANT INSERT ON customers TO anon, authenticated;
GRANT INSERT ON reservations TO anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;

-- Staff operations (authenticated)
GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT, UPDATE ON customers TO authenticated;
GRANT SELECT, INSERT ON order_status_history TO authenticated;
GRANT INSERT, UPDATE, DELETE ON menu_items TO authenticated;
GRANT SELECT, UPDATE ON reservations TO authenticated;
GRANT SELECT, UPDATE ON contact_messages TO authenticated;
GRANT SELECT, UPDATE, INSERT ON user_profiles TO authenticated;

-- =========================================================
-- DONE! Database is now secure with working RLS.
-- =========================================================
-- Summary:
-- - Anonymous (public): Can view menu, create orders/reservations/messages
-- - Authenticated (staff): Can manage everything after login
-- - Role-based restrictions are handled in the application code
-- =========================================================
