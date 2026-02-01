-- =========================================================
-- MENU FEATURED COLUMN - Run in Supabase SQL Editor
-- =========================================================

-- Add is_featured column to menu_items
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;

-- Done! Now you can mark items as featured in the dashboard.
