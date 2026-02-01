-- =========================================================
-- FINAL WORKING RLS POLICIES FOR COQ MAGIC
-- =========================================================
-- Uses auth.uid() IS NOT NULL instead of auth.role()
-- This is the correct way to check authentication in Supabase
-- =========================================================

-- =========================================================
-- STEP 1: DROP ALL POLICIES
-- =========================================================

DROP POLICY IF EXISTS "Anyone can view menu" ON menu_items;
DROP POLICY IF EXISTS "Authenticated can manage menu" ON menu_items;
DROP POLICY IF EXISTS "Anyone can view zones" ON delivery_zones;
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can view orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can update orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can delete orders" ON orders;
DROP POLICY IF EXISTS "Anyone can create customers" ON customers;
DROP POLICY IF EXISTS "Authenticated can view customers" ON customers;
DROP POLICY IF EXISTS "Authenticated can update customers" ON customers;
DROP POLICY IF EXISTS "Authenticated can view status history" ON order_status_history;
DROP POLICY IF EXISTS "Authenticated can insert status history" ON order_status_history;
DROP POLICY IF EXISTS "Users can view any profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Anyone can create reservations" ON reservations;
DROP POLICY IF EXISTS "Authenticated can view reservations" ON reservations;
DROP POLICY IF EXISTS "Authenticated can update reservations" ON reservations;
DROP POLICY IF EXISTS "Anyone can send messages" ON contact_messages;
DROP POLICY IF EXISTS "Authenticated can view messages" ON contact_messages;
DROP POLICY IF EXISTS "Authenticated can update messages" ON contact_messages;

-- =========================================================
-- STEP 2: ENABLE RLS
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
-- STEP 3: CREATE POLICIES (using auth.uid() IS NOT NULL)
-- =========================================================

-- Menu: Anyone can view, logged-in users can manage
CREATE POLICY "Anyone can view menu" ON menu_items 
    FOR SELECT USING (true);

CREATE POLICY "Authenticated can manage menu" ON menu_items 
    FOR ALL USING (auth.uid() IS NOT NULL);

-- Delivery zones: Anyone can view
CREATE POLICY "Anyone can view zones" ON delivery_zones 
    FOR SELECT USING (true);

-- Orders: Anyone insert, logged-in users manage
CREATE POLICY "Anyone can create orders" ON orders 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view orders" ON orders 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can update orders" ON orders 
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can delete orders" ON orders 
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Customers: Anyone insert, logged-in users manage
CREATE POLICY "Anyone can create customers" ON customers 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view customers" ON customers 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can update customers" ON customers 
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Order status history: Logged-in users only
CREATE POLICY "Authenticated can view status history" ON order_status_history 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can insert status history" ON order_status_history 
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- User profiles: Logged-in users view all, update own, insert own
CREATE POLICY "Users can view any profile" ON user_profiles 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own profile" ON user_profiles 
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON user_profiles 
    FOR INSERT WITH CHECK (id = auth.uid());

-- Reservations: Anyone insert, logged-in users manage
CREATE POLICY "Anyone can create reservations" ON reservations 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view reservations" ON reservations 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can update reservations" ON reservations 
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Contact messages: Anyone insert, logged-in users manage
CREATE POLICY "Anyone can send messages" ON contact_messages 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated can view messages" ON contact_messages 
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated can update messages" ON contact_messages 
    FOR UPDATE USING (auth.uid() IS NOT NULL);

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
-- SUCCESS! RLS is now properly configured.
-- =========================================================
