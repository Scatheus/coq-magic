/*
  Supabase Client Configuration for Coq Magic
  
  SETUP INSTRUCTIONS:
  1. Go to https://supabase.com and create a free account
  2. Create a new project (free tier)
  3. Go to Project Settings > API
  4. Copy your "anon public" key and "URL"
  5. Replace the placeholders below
  
  The free tier includes:
  - 500MB database storage
  - 50MB file storage
  - 500K Edge Function invocations
  - Unlimited API requests
*/

import { createClient } from '@supabase/supabase-js';

// TODO: Replace these with your Supabase project credentials
// You get these from: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// Create and export the Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
    return SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
        SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
        SUPABASE_URL.includes('supabase.co');
};

// ================== ORDER FUNCTIONS ==================

/**
 * Create a new order
 * @param {Object} orderData - Order details
 * @returns {Object} Created order or error
 */
export async function createOrder(orderData) {
    try {
        // Generate order number (e.g., COQ-20260127-0001)
        const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        const orderNumber = `COQ-${today}-${random}`;

        const { data, error } = await supabase
            .from('orders')
            .insert([{
                order_number: orderNumber,
                customer_name: orderData.customerName,
                customer_phone: orderData.customerPhone,
                delivery_address: orderData.deliveryAddress,
                delivery_zone: orderData.deliveryZone,
                items: orderData.items,
                subtotal: orderData.subtotal,
                delivery_fee: orderData.deliveryFee || 0,
                total: orderData.total,
                payment_method: orderData.paymentMethod || 'COD',
                notes: orderData.notes || '',
                status: 'pending'
            }])
            .select()
            .single();

        if (error) throw error;
        return { success: true, order: data };
    } catch (error) {
        console.error('Error creating order:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get all orders (for admin dashboard)
 * @param {string} status - Filter by status (optional)
 * @returns {Array} List of orders
 */
export async function getOrders(status = null) {
    try {
        let query = supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (status) {
            query = query.eq('status', status);
        }

        const { data, error } = await query;
        if (error) throw error;
        return { success: true, orders: data };
    } catch (error) {
        console.error('Error fetching orders:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update order status
 * @param {string} orderId - Order ID
 * @param {string} newStatus - New status
 * @returns {Object} Updated order
 */
export async function updateOrderStatus(orderId, newStatus) {
    try {
        const updates = { status: newStatus };

        // Add timestamps for specific statuses
        if (newStatus === 'confirmed') {
            updates.confirmed_at = new Date().toISOString();
        } else if (newStatus === 'delivered') {
            updates.delivered_at = new Date().toISOString();
        }

        const { data, error } = await supabase
            .from('orders')
            .update(updates)
            .eq('id', orderId)
            .select()
            .single();

        if (error) throw error;
        return { success: true, order: data };
    } catch (error) {
        console.error('Error updating order:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get order by order number
 * @param {string} orderNumber - Order number (e.g., COQ-20260127-ABCD)
 * @returns {Object} Order details
 */
export async function getOrderByNumber(orderNumber) {
    try {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('order_number', orderNumber)
            .single();

        if (error) throw error;
        return { success: true, order: data };
    } catch (error) {
        console.error('Error fetching order:', error);
        return { success: false, error: error.message };
    }
}

// ================== CUSTOMER FUNCTIONS ==================

/**
 * Get or create customer by phone
 * @param {string} phone - Customer phone number
 * @param {string} name - Customer name (optional)
 * @returns {Object} Customer record
 */
export async function getOrCreateCustomer(phone, name = null) {
    try {
        // First try to find existing customer
        let { data: customer, error } = await supabase
            .from('customers')
            .select('*')
            .eq('phone', phone)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            throw error;
        }

        // If customer doesn't exist, create new one
        if (!customer) {
            const { data: newCustomer, error: createError } = await supabase
                .from('customers')
                .insert([{ phone, name }])
                .select()
                .single();

            if (createError) throw createError;
            customer = newCustomer;
        }

        return { success: true, customer };
    } catch (error) {
        console.error('Error with customer:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Check if customer is blacklisted
 * @param {string} phone - Customer phone number
 * @returns {boolean} True if blacklisted
 */
export async function isCustomerBlacklisted(phone) {
    try {
        const { data, error } = await supabase
            .from('customers')
            .select('is_blacklisted')
            .eq('phone', phone)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data?.is_blacklisted || false;
    } catch (error) {
        console.error('Error checking blacklist:', error);
        return false;
    }
}

/**
 * Blacklist a customer
 * @param {string} phone - Customer phone number
 * @param {boolean} blacklist - True to blacklist, false to unblacklist
 */
export async function setCustomerBlacklist(phone, blacklist = true) {
    try {
        const { error } = await supabase
            .from('customers')
            .update({ is_blacklisted: blacklist })
            .eq('phone', phone);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error updating blacklist:', error);
        return { success: false, error: error.message };
    }
}

// ================== DELIVERY ZONE FUNCTIONS ==================

/**
 * Get all active delivery zones
 * @returns {Array} List of delivery zones
 */
export async function getDeliveryZones() {
    try {
        const { data, error } = await supabase
            .from('delivery_zones')
            .select('*')
            .eq('is_active', true)
            .order('name');

        if (error) throw error;
        return { success: true, zones: data };
    } catch (error) {
        console.error('Error fetching zones:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get delivery fee for a zone
 * @param {string} zoneId - Zone ID
 * @returns {Object} Delivery fee and minimum order
 */
export async function getZoneDetails(zoneId) {
    try {
        const { data, error } = await supabase
            .from('delivery_zones')
            .select('*')
            .eq('id', zoneId)
            .single();

        if (error) throw error;
        return { success: true, zone: data };
    } catch (error) {
        console.error('Error fetching zone:', error);
        return { success: false, error: error.message };
    }
}

// ================== REAL-TIME SUBSCRIPTIONS ==================

/**
 * Subscribe to new orders (for admin dashboard)
 * @param {Function} callback - Function to call when new order arrives
 * @returns {Object} Subscription object (call .unsubscribe() to stop)
 */
export function subscribeToOrders(callback) {
    return supabase
        .channel('orders')
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'orders' },
            (payload) => {
                callback(payload);
            }
        )
        .subscribe();
}

// ================== OTP VERIFICATION ==================

/**
 * Store OTP code for verification
 * Uses a simple table to store temporary codes
 */
export async function storeOTP(phone, code) {
    try {
        // Delete any existing OTP for this phone
        await supabase
            .from('otp_codes')
            .delete()
            .eq('phone', phone);

        // Insert new OTP (expires in 5 minutes)
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

        const { error } = await supabase
            .from('otp_codes')
            .insert([{ phone, code, expires_at: expiresAt }]);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error storing OTP:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Verify OTP code
 * @param {string} phone - Phone number
 * @param {string} code - OTP code entered by user
 * @returns {boolean} True if valid
 */
export async function verifyOTP(phone, code) {
    try {
        const { data, error } = await supabase
            .from('otp_codes')
            .select('*')
            .eq('phone', phone)
            .eq('code', code)
            .gt('expires_at', new Date().toISOString())
            .single();

        if (error || !data) return { success: false, valid: false };

        // Delete used OTP
        await supabase
            .from('otp_codes')
            .delete()
            .eq('phone', phone);

        // Mark customer as verified
        await supabase
            .from('customers')
            .update({ is_verified: true })
            .eq('phone', phone);

        return { success: true, valid: true };
    } catch (error) {
        console.error('Error verifying OTP:', error);
        return { success: false, valid: false };
    }
}

// ================== UTILITY FUNCTIONS ==================

/**
 * Generate a 6-digit OTP code
 */
export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Format phone number for Morocco (+212)
 * @param {string} phone - Raw phone number
 * @returns {string} Formatted phone number
 */
export function formatMoroccanPhone(phone) {
    // Remove all non-digits
    let cleaned = phone.replace(/\D/g, '');

    // Handle different formats
    if (cleaned.startsWith('212')) {
        cleaned = cleaned.substring(3);
    } else if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }

    // Ensure 9 digits (Moroccan mobile)
    if (cleaned.length === 9) {
        return `+212${cleaned}`;
    }

    return phone; // Return original if can't parse
}

export default supabase;
