-- Create reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    guests TEXT NOT NULL,
    notes TEXT,
    status TEXT DEFAULT 'pending', -- pending, confirmed, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    contact TEXT NOT NULL, -- email or phone
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Policies for reservations
-- JOIN with user_profiles to check roles
-- Note: We assume user_profiles.id links to auth.users.id

-- Public can insert (create reservation)
CREATE POLICY "Public can create reservations" 
ON reservations FOR INSERT 
WITH CHECK (true);

-- Only admins/managers/staff can view reservations
CREATE POLICY "Staff can view reservations" 
ON reservations FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid() 
        AND role IN ('admin', 'manager', 'equipier')
    )
);

-- Only admins/managers/staff can update reservations (e.g. status)
CREATE POLICY "Staff can update reservations" 
ON reservations FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid() 
        AND role IN ('admin', 'manager', 'equipier')
    )
);

-- Policies for contact_messages
-- Public can insert (send message)
CREATE POLICY "Public can send messages" 
ON contact_messages FOR INSERT 
WITH CHECK (true);

-- Only admins/managers can view messages
CREATE POLICY "Staff can view messages" 
ON contact_messages FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE id = auth.uid() 
        AND role IN ('admin', 'manager')
    )
);

-- Only admins/managers can update messages (mark as read)
CREATE POLICY "Staff can update messages" 
ON contact_messages FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE id = auth.uid() 
        AND role IN ('admin', 'manager')
    )
);
