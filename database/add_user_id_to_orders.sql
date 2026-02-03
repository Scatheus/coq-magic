-- Add user_id to orders so account page can show orders by logged-in user
-- Run this in Supabase SQL Editor if your orders table doesn't have user_id yet.

ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);

COMMENT ON COLUMN public.orders.user_id IS 'Auth user who placed the order (if logged in)';
