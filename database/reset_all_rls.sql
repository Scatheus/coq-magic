-- =========================================================
-- COMPLETE RESET & REBUILD RLS POLICIES
-- =========================================================
-- This script drops EVERYTHING first, then rebuilds cleanly
-- Run this ENTIRE SQL in Supabase Dashboard > SQL Editor
-- =========================================================

-- =========================================================
-- STEP 1: DROP ABSOLUTELY ALL POLICIES (INCLUDING NEW ONES)
-- =========================================================

-- Orders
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
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can view orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can update orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can delete orders" ON orders;

-- Menu items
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
DROP POLICY IF EXISTS "Anyone can view menu" ON menu_items;
DROP POLICY IF EXISTS "Authenticated can manage menu" ON menu_items;

-- User profiles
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
DROP POLICY IF EXISTS "Users can view any profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Customers
DROP POLICY IF EXISTS "Allow read customers" ON customers;
DROP POLICY IF EXISTS "Allow insert customers" ON customers;
DROP POLICY IF EXISTS "Allow update customers" ON customers;
DROP POLICY IF EXISTS "customers_select_policy" ON customers;
DROP POLICY IF EXISTS "customers_insert_policy" ON customers;
DROP POLICY IF EXISTS "customers_update_policy" ON customers;
DROP POLICY IF EXISTS "Public can create customers" ON customers;
DROP POLICY IF EXISTS "Staff can view customers" ON customers;
DROP POLICY IF EXISTS "Staff can update customers" ON customers;
DROP POLICY IF EXISTS "Anyone can create customers" ON customers;
DROP POLICY IF EXISTS "Authenticated can view customers" ON customers;
DROP POLICY IF EXISTS "Authenticated can update customers" ON customers;

-- Order status history
DROP POLICY IF EXISTS "Allow read order_status_history" ON order_status_history;
DROP POLICY IF EXISTS "Allow insert order_status_history" ON order_status_history;
DROP POLICY IF EXISTS "order_status_history_select_policy" ON order_status_history;
DROP POLICY IF EXISTS "order_status_history_insert_policy" ON order_status_history;
DROP POLICY IF EXISTS "Staff can view status history" ON order_status_history;
DROP POLICY IF EXISTS "Staff can insert status history" ON order_status_history;
DROP POLICY IF EXISTS "Authenticated can view status history" ON order_status_history;
DROP POLICY IF EXISTS "Authenticated can insert status history" ON order_status_history;

-- Delivery zones
DROP POLICY IF EXISTS "Allow read delivery_zones" ON delivery_zones;
DROP POLICY IF EXISTS "delivery_zones_select_policy" ON delivery_zones;
DROP POLICY IF EXISTS "Public can view zones" ON delivery_zones;
DROP POLICY IF EXISTS "Anyone can view zones" ON delivery_zones;

-- Reservations
DROP POLICY IF EXISTS "Public can create reservations" ON reservations;
DROP POLICY IF EXISTS "Staff can view reservations" ON reservations;
DROP POLICY IF EXISTS "Staff can update reservations" ON reservations;
DROP POLICY IF EXISTS "Anyone can create reservations" ON reservations;
DROP POLICY IF EXISTS "Authenticated can view reservations" ON reservations;
DROP POLICY IF EXISTS "Authenticated can update reservations" ON reservations;

-- Contact messages
DROP POLICY IF EXISTS "Public can send messages" ON contact_messages;
DROP POLICY IF EXISTS "Staff can view messages" ON contact_messages;
DROP POLICY IF EXISTS "Staff can update messages" ON contact_messages;
DROP POLICY IF EXISTS "Anyone can send messages" ON contact_messages;
DROP POLICY IF EXISTS "Authenticated can view messages" ON contact_messages;
DROP POLICY IF EXISTS "Authenticated can update messages" ON contact_messages;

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
-- STEP 3: CREATE FRESH POLICIES
-- =========================================================

-- Menu: Anyone can view, authenticated can manage
CREATE POLICY "Anyone can view menu" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage menu" ON menu_items FOR ALL USING (auth.role() = 'authenticated');

-- Delivery zones: Anyone can view
CREATE POLICY "Anyone can view zones" ON delivery_zones FOR SELECT USING (true);

-- Orders: Anyone insert, authenticated manage
CREATE POLICY "Anyone can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated can view orders" ON orders FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can update orders" ON orders FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can delete orders" ON orders FOR DELETE USING (auth.role() = 'authenticated');

-- Customers: Anyone insert, authenticated manage
CREATE POLICY "Anyone can create customers" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated can view customers" ON customers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can update customers" ON customers FOR UPDATE USING (auth.role() = 'authenticated');

-- Order status history: Authenticated only
CREATE POLICY "Authenticated can view status history" ON order_status_history FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can insert status history" ON order_status_history FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- User profiles: Authenticated can view all, update own, insert own
CREATE POLICY "Users can view any profile" ON user_profiles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON user_profiles FOR INSERT WITH CHECK (id = auth.uid());

-- Reservations: Anyone insert, authenticated manage
CREATE POLICY "Anyone can create reservations" ON reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated can view reservations" ON reservations FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can update reservations" ON reservations FOR UPDATE USING (auth.role() = 'authenticated');

-- Contact messages: Anyone insert, authenticated manage
CREATE POLICY "Anyone can send messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated can view messages" ON contact_messages FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated can update messages" ON contact_messages FOR UPDATE USING (auth.role() = 'authenticated');

-- =========================================================
-- STEP 4: GRANT PERMISSIONS
-- =========================================================

GRANT SELECT ON menu_items TO anon, authenticated;
GRANT SELECT ON delivery_zones TO anon, authenticated;
GRANT INSERT ON orders TO anon, authenticated;
GRANT INSERT ON customers TO anon, authenticated;
GRANT INSERT ON reservations TO anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;

GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT, UPDATE ON customers TO authenticated;
GRANT SELECT, INSERT ON order_status_history TO authenticated;
GRANT INSERT, UPDATE, DELETE ON menu_items TO authenticated;
GRANT SELECT, UPDATE ON reservations TO authenticated;
GRANT SELECT, UPDATE ON contact_messages TO authenticated;
GRANT SELECT, UPDATE, INSERT ON user_profiles TO authenticated;

-- =========================================================
-- SUCCESS! All policies have been reset and recreated.
-- =========================================================
