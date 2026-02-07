import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface OrderItem {
    id: string;
    title: string;
    price: number;
    qty: number;
}

interface OrderRequest {
    customer_name: string;
    customer_phone: string;
    delivery_address: string;
    delivery_zone?: string;
    items: OrderItem[];
    notes?: string;
}

Deno.serve(async (req: Request) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // Verify authentication
        const authHeader = req.headers.get('Authorization');

        // Initialize Supabase clients
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

        // Service client for database operations
        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

        // Parse request body
        const body: OrderRequest = await req.json();
        const { customer_name, customer_phone, delivery_address, delivery_zone, items, notes } = body;

        // Validate required fields
        if (!customer_name || !customer_phone || !delivery_address || !items?.length) {
            return new Response(
                JSON.stringify({ success: false, error: 'Données manquantes' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Validate phone format (Moroccan numbers)
        const phoneRegex = /^(\+212|0)?[567]\d{8}$/;
        const cleanPhone = customer_phone.replace(/\s/g, '');
        if (!phoneRegex.test(cleanPhone)) {
            return new Response(
                JSON.stringify({ success: false, error: 'Numéro de téléphone invalide' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Extract item IDs from the order
        const itemIds = items.map(item => item.id);

        // Fetch actual prices from database
        const { data: menuItems, error: menuError } = await supabaseAdmin
            .from('menu_items')
            .select('id, title, price')
            .in('id', itemIds);

        if (menuError) {
            console.error('Menu fetch error:', menuError);
            return new Response(
                JSON.stringify({ success: false, error: 'Erreur lors de la vérification des prix' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Create a price lookup map
        const priceMap = new Map(menuItems?.map(item => [item.id, item.price]) || []);

        // Recalculate totals using SERVER prices (ignore client prices)
        let serverSubtotal = 0;
        const validatedItems: OrderItem[] = [];

        for (const item of items) {
            const serverPrice = priceMap.get(item.id);

            if (serverPrice === undefined) {
                return new Response(
                    JSON.stringify({ success: false, error: `Produit non trouvé: ${item.title}` }),
                    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                );
            }

            // Use server price, not client price
            validatedItems.push({
                id: item.id,
                title: item.title,
                price: serverPrice,
                qty: Math.max(1, Math.min(99, Math.floor(item.qty))) // Clamp quantity 1-99
            });

            serverSubtotal += serverPrice * validatedItems[validatedItems.length - 1].qty;
        }

        // Calculate tax and total (10% tax rate, free delivery)
        const TAX_RATE = 0.1;
        const serverTax = Math.round(serverSubtotal * TAX_RATE);
        const serverTotal = serverSubtotal + serverTax;

        // Generate order number
        const orderNumber = `CM-${Date.now().toString(36).toUpperCase()}`;

        // Insert order with SERVER-calculated values
        const { data: order, error: insertError } = await supabaseAdmin
            .from('orders')
            .insert({
                order_number: orderNumber,
                customer_name: customer_name.slice(0, 80),
                customer_phone: cleanPhone.slice(0, 30),
                delivery_address: delivery_address.slice(0, 240),
                delivery_zone: delivery_zone || null,
                items: validatedItems,
                subtotal: serverSubtotal,
                tax: serverTax,
                total: serverTotal,
                delivery_fee: 0,
                payment_method: 'COD',
                status: 'pending',
                notes: notes?.slice(0, 600) || null
            })
            .select()
            .single();

        if (insertError) {
            console.error('Order insert error:', insertError);
            return new Response(
                JSON.stringify({ success: false, error: 'Erreur lors de la création de la commande' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        return new Response(
            JSON.stringify({
                success: true,
                order: {
                    id: order.id,
                    order_number: order.order_number,
                    total: order.total,
                    status: order.status
                }
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        console.error('Validate order error:', error);
        return new Response(
            JSON.stringify({ success: false, error: 'Erreur serveur' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
});
