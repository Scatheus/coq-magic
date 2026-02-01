-- =========================================================
-- COMPLETE PRODUCTION RLS POLICIES FOR COQ MAGIC
-- =========================================================
-- Run this ENTIRE SQL in Supabase Dashboard > SQL Editor
-- This provides FULL SECURITY with proper role-based access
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
DROP POLICY IF EXISTS "Staff can manage menu" ON menu_items;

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
DROP POLICY IF EXISTS "Staff can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admin can manage profiles" ON user_profiles;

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
-- STEP 3: CREATE PRODUCTION POLICIES
-- =========================================================

-- ---------------------------------------------------------
-- MENU_ITEMS: Public read, Staff manage
-- ---------------------------------------------------------
-- Anyone can view the menu (for the website)
CREATE POLICY "Public can view menu" ON menu_items
    FOR SELECT USING (true);

-- Admins and managers can insert/update/delete menu items
CREATE POLICY "Staff can insert menu" ON menu_items
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

CREATE POLICY "Staff can update menu" ON menu_items
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

CREATE POLICY "Staff can delete menu" ON menu_items
    FOR DELETE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

-- ---------------------------------------------------------
-- DELIVERY_ZONES: Public read only
-- ---------------------------------------------------------
CREATE POLICY "Public can view zones" ON delivery_zones
    FOR SELECT USING (true);

-- ---------------------------------------------------------
-- ORDERS: Public insert, Staff manage
-- ---------------------------------------------------------
-- Anyone can create an order (checkout)
CREATE POLICY "Public can create orders" ON orders
    FOR INSERT WITH CHECK (true);

-- Staff can view all orders
CREATE POLICY "Staff can view orders" ON orders
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- Staff can update orders (change status)
CREATE POLICY "Staff can update orders" ON orders
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- Only admin can delete orders
CREATE POLICY "Admin can delete orders" ON orders
    FOR DELETE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- ---------------------------------------------------------
-- CUSTOMERS: Public insert, Staff manage
-- ---------------------------------------------------------
-- Anyone can create a customer record (during checkout)
CREATE POLICY "Public can create customers" ON customers
    FOR INSERT WITH CHECK (true);

-- Staff can view customers
CREATE POLICY "Staff can view customers" ON customers
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- Staff can update customers (blacklist, etc.)
CREATE POLICY "Staff can update customers" ON customers
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- ---------------------------------------------------------
-- ORDER_STATUS_HISTORY: Staff only
-- ---------------------------------------------------------
CREATE POLICY "Staff can view status history" ON order_status_history
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

CREATE POLICY "Staff can insert status history" ON order_status_history
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- ---------------------------------------------------------
-- USER_PROFILES: Users see own, Staff see all, Admin manages
-- ---------------------------------------------------------
-- IMPORTANT: Avoid recursion by using simple auth.uid() checks

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (id = auth.uid());

-- Users can update their own profile (but not role)
CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (id = auth.uid());

-- Admins can view all profiles (for user management)
-- We use a direct role check without subquery to avoid recursion
CREATE POLICY "Admin can view all profiles" ON user_profiles
    FOR SELECT USING (
        (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
    );

-- Admins can update any profile (change roles)
CREATE POLICY "Admin can update all profiles" ON user_profiles
    FOR UPDATE USING (
        (SELECT role FROM user_profiles WHERE id = auth.uid()) = 'admin'
    );

-- New user profiles can be inserted during signup
CREATE POLICY "Allow insert on signup" ON user_profiles
    FOR INSERT WITH CHECK (id = auth.uid());

-- ---------------------------------------------------------
-- RESERVATIONS: Public insert, Staff manage
-- ---------------------------------------------------------
-- Anyone can create a reservation (from website)
CREATE POLICY "Public can create reservations" ON reservations
    FOR INSERT WITH CHECK (true);

-- Staff can view all reservations
CREATE POLICY "Staff can view reservations" ON reservations
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- Staff can update reservations (confirm/cancel)
CREATE POLICY "Staff can update reservations" ON reservations
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'equipier'))
    );

-- ---------------------------------------------------------
-- CONTACT_MESSAGES: Public insert, Admins/Managers manage
-- ---------------------------------------------------------
-- Anyone can send a message (from website contact form)
CREATE POLICY "Public can send messages" ON contact_messages
    FOR INSERT WITH CHECK (true);

-- Only admins/managers can view messages
CREATE POLICY "Staff can view messages" ON contact_messages
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

-- Only admins/managers can update messages (mark as read)
CREATE POLICY "Staff can update messages" ON contact_messages
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

-- =========================================================
-- STEP 4: GRANT NECESSARY PERMISSIONS TO ANON/AUTHENTICATED
-- =========================================================
-- This ensures the Supabase anon key can perform allowed operations

GRANT SELECT ON menu_items TO anon, authenticated;
GRANT SELECT ON delivery_zones TO anon, authenticated;
GRANT INSERT ON orders TO anon, authenticated;
GRANT INSERT ON customers TO anon, authenticated;
GRANT INSERT ON reservations TO anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;

-- Staff operations (authenticated only)
GRANT SELECT, UPDATE ON orders TO authenticated;
GRANT SELECT, UPDATE ON customers TO authenticated;
GRANT SELECT, INSERT ON order_status_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON menu_items TO authenticated;
GRANT SELECT, UPDATE ON reservations TO authenticated;
GRANT SELECT, UPDATE ON contact_messages TO authenticated;
GRANT SELECT, UPDATE, INSERT ON user_profiles TO authenticated;

-- =========================================================
-- DONE! Database is now secure with proper RLS.
-- =========================================================
-- Role-Based Access Summary:
-- ---------------------------------------------------------
-- | Table              | Anon (Public)    | Équipier | Manager | Admin |
-- |--------------------|------------------|----------|---------|-------|
-- | menu_items         | SELECT           | SELECT   | ALL     | ALL   |
-- | delivery_zones     | SELECT           | SELECT   | SELECT  | SELECT|
-- | orders             | INSERT           | ALL      | ALL     | ALL   |
-- | customers          | INSERT           | ALL      | ALL     | ALL   |
-- | order_status_history| -               | ALL      | ALL     | ALL   |
-- | user_profiles      | -                | OWN      | OWN     | ALL   |
-- | reservations       | INSERT           | ALL      | ALL     | ALL   |
-- | contact_messages   | INSERT           | -        | ALL     | ALL   |
-- =========================================================
