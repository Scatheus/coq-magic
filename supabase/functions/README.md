# Edge Functions

Deploy with Supabase CLI: `supabase functions deploy <name>`.

## create-staff

- **Purpose:** Create staff users (admin only). Uses `SUPABASE_SERVICE_ROLE_KEY` server-side.
- **Secrets:** `SUPABASE_SERVICE_ROLE_KEY` (set in Dashboard → Edge Functions → Secrets; may already exist).
- **Client:** `AuthContext.createStaffMember()` calls this function with the user's JWT.

## contact-with-recaptcha

- **Purpose:** Verify reCAPTCHA v3 token with Google, then insert into `contact_messages`.
- **Secrets:** `RECAPTCHA_SECRET_KEY` (from [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin)).
- **Client:** Contact form uses `react-google-recaptcha-v3` and sends token + form to this function.

## Env (React app)

- `REACT_APP_RECAPTCHA_SITE_KEY` – reCAPTCHA v3 site key (public). Default in code: `6Lfv2F4sAAAAAB4vlERb24LSvO7D5n3PhdyI4xa9`.
