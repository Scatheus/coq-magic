// Supabase Edge Function: contact-with-recaptcha
// Verifies reCAPTCHA v3 token with Google, then inserts message into contact_messages.
// Set secret: RECAPTCHA_SECRET_KEY (from Google reCAPTCHA admin)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function corsHeaders(origin: string) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };
}

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get('Origin') || '*';
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') || '*';
  const originToUse = allowedOrigin === '*' ? requestOrigin : allowedOrigin;

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(originToUse) });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Non autorisé' }),
        { status: 401, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } },
      );
    }

    const body = await req.json();
    const { token, name, contact, msg } = body;
    if (!token || !name || !contact || !msg) {
      return new Response(
        JSON.stringify({ success: false, error: 'token, name, contact et msg requis' }),
        { status: 400, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
      );
    }

    const safeName = String(name).trim();
    const safeContact = String(contact).trim();
    const safeMsg = String(msg).trim();
    if (safeName.length > 80 || safeContact.length > 120 || safeMsg.length > 1200) {
      return new Response(
        JSON.stringify({ success: false, error: 'Message trop long' }),
        { status: 400, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } },
      );
    }

    const secret = Deno.env.get('RECAPTCHA_SECRET_KEY');
    if (!secret) {
      return new Response(
        JSON.stringify({ success: false, error: 'RECAPTCHA_SECRET_KEY non configurée' }),
        { status: 500, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
      );
    }

    const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
    });
    const verify = await verifyRes.json();

    if (!verify.success) {
      return new Response(
        JSON.stringify({ success: false, error: 'Vérification reCAPTCHA échouée' }),
        { status: 400, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
      );
    }

    if (typeof verify.score === 'number' && verify.score < 0.5) {
      return new Response(
        JSON.stringify({ success: false, error: 'Score reCAPTCHA insuffisant' }),
        { status: 400, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } },
      );
    }

    if (verify.action && verify.action !== 'contact') {
      return new Response(
        JSON.stringify({ success: false, error: 'Action reCAPTCHA invalide' }),
        { status: 400, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } },
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseAnon = createClient(supabaseUrl, anonKey);

    const bearer = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabaseAnon.auth.getUser(bearer);
    if (userError || !userData?.user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Session invalide' }),
        { status: 401, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } },
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabase
      .from('contact_messages')
      .insert([{ name: safeName, contact: safeContact, message: safeMsg, is_read: false }])
      .select()
      .single();

    if (error) {
      return new Response(
        JSON.stringify({ success: false, error: error.message }),
        { status: 500, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: data }),
      { status: 200, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: String(err) }),
      { status: 500, headers: { ...corsHeaders(originToUse), 'Content-Type': 'application/json' } }
    );
  }
});
