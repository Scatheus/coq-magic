-- This schema is for context only and is not meant to be run.
-- table order and constraints may not be valid for execution.
-- the source is supabase!

CREATE TABLE public.contact_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) <= 80),
  contact text NOT NULL CHECK (length(contact) <= 120),
  message text NOT NULL CHECK (length(message) <= 1200),
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  CONSTRAINT contact_messages_pkey PRIMARY KEY (id)
);
CREATE TABLE public.customers (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  phone character varying NOT NULL UNIQUE,
  name character varying,
  email character varying,
  addresses jsonb DEFAULT '[]'::jsonb,
  is_verified boolean DEFAULT false,
  is_blacklisted boolean DEFAULT false,
  blacklist_reason text,
  order_count integer DEFAULT 0,
  total_spent numeric DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT customers_pkey PRIMARY KEY (id)
);
CREATE TABLE public.delivery_zones (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name character varying NOT NULL,
  name_ar character varying,
  branch character varying NOT NULL,
  delivery_fee numeric DEFAULT 0,
  min_order numeric DEFAULT 50,
  estimated_time character varying DEFAULT '30-45 min'::character varying,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT delivery_zones_pkey PRIMARY KEY (id)
);
CREATE TABLE public.menu_items (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title character varying NOT NULL,
  title_ar character varying,
  description text,
  description_ar text,
  category character varying NOT NULL,
  price numeric NOT NULL,
  image_url text,
  is_available boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT menu_items_pkey PRIMARY KEY (id)
);
CREATE TABLE public.order_status_history (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  order_id uuid,
  old_status character varying,
  new_status character varying NOT NULL,
  changed_by character varying,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT order_status_history_pkey PRIMARY KEY (id),
  CONSTRAINT order_status_history_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id)
);
CREATE TABLE public.orders (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  order_number character varying NOT NULL UNIQUE,
  customer_id uuid,
  customer_name character varying NOT NULL CHECK (length(customer_name::text) <= 80),
  customer_phone character varying NOT NULL CHECK (length(customer_phone::text) <= 30),
  delivery_address text NOT NULL CHECK (length(delivery_address) <= 240),
  delivery_zone character varying,
  delivery_zone_id uuid,
  items jsonb NOT NULL CHECK (octet_length(items::text) <= 20000),
  subtotal numeric NOT NULL,
  delivery_fee numeric DEFAULT 0,
  tax numeric DEFAULT 0,
  total numeric NOT NULL,
  payment_method character varying DEFAULT 'COD'::character varying,
  payment_status character varying DEFAULT 'pending'::character varying,
  status character varying DEFAULT 'pending'::character varying,
  notes text CHECK (length(COALESCE(notes, ''::text)) <= 600),
  rejection_reason text,
  assigned_to character varying,
  created_at timestamp with time zone DEFAULT now(),
  confirmed_at timestamp with time zone,
  preparing_at timestamp with time zone,
  ready_at timestamp with time zone,
  delivering_at timestamp with time zone,
  delivered_at timestamp with time zone,
  cancelled_at timestamp with time zone,
  user_id uuid,
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id),
  CONSTRAINT orders_delivery_zone_id_fkey FOREIGN KEY (delivery_zone_id) REFERENCES public.delivery_zones(id),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.reservations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) <= 80),
  phone text NOT NULL CHECK (length(phone) <= 30),
  date text NOT NULL,
  time text NOT NULL,
  guests text NOT NULL,
  notes text CHECK (length(COALESCE(notes, ''::text)) <= 600),
  status text DEFAULT 'pending'::text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  CONSTRAINT reservations_pkey PRIMARY KEY (id)
);
CREATE TABLE public.user_profiles (
  id uuid NOT NULL,
  email text NOT NULL UNIQUE,
  full_name text,
  phone text,
  role text DEFAULT 'client'::text CHECK (role = ANY (ARRAY['admin'::text, 'manager'::text, 'equipier'::text, 'client'::text])),
  branch text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT user_profiles_pkey PRIMARY KEY (id),
  CONSTRAINT user_profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);


-- didn't include the RLS here for security reasons!!