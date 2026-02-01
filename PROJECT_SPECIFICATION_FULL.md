# Coq Magic — Complete Project Specification (Full Documentation)

This document describes **every page, feature, file, and technical detail** of the Coq Magic website so that anyone can understand exactly what the project contains and determine a fair price.

---

## 1. Project Overview

- **Name:** Coq Magic (coq_magic)
- **Type:** Restaurant website with online ordering, customer auth, and staff admin dashboard
- **Target:** Restaurant "Coq Magic" (Morocco) — méchoui and grillades au feu de bois
- **Language:** French (UI and content)
- **Currency:** Moroccan Dirham (DH)
- **Tech:** React 19, React Router 7, Supabase (Auth + PostgreSQL + Realtime), Create React App

---

## 2. File Structure (Every File)

### 2.1 Root

| File | Purpose |
|------|--------|
| `package.json` | Project name `coq_magic`, version `0.1.0`, dependencies (React 19, react-router-dom 7, @supabase/supabase-js 2.93.x, testing-library, web-vitals). Scripts: start, build, test, eject. |
| `package-lock.json` | Locked dependency versions |
| `.gitignore` | Ignores node_modules, build, .env*.local, coverage, .vercel, etc. |
| `.env.development` | Environment variables (not in repo; typically REACT_APP_SUPABASE_URL, REACT_APP_SUPABASE_ANON_KEY, optionally REACT_APP_SITE_PASSWORD) |
| `README.md` | Default Create React App README (not customized for Coq Magic) |
| `RESPONSIVE_REDESIGN_NOTES.md` | Documentation of mobile-first responsive CSS breakpoints and changes |

### 2.2 `public/`

| File/Folder | Purpose |
|-------------|--------|
| `index.html` | Single HTML shell: lang="en", viewport meta, theme-color #000000, title "React App", div#root. Links favicon, apple-touch-icon, manifest. |
| `favicon.ico` | Site favicon |
| `logo192.png`, `logo512.png` | PWA icons (default CRA) |
| `manifest.json` | PWA manifest: short_name "React App", name "Create React App Sample", start_url ".", display standalone, theme_color #000000, background_color #ffffff. Not customized for Coq Magic. |
| `robots.txt` | User-agent: * / Disallow: (allow all) |
| `assets/440707205_460585529656664_5218452052846847678_n.png` | One PNG asset (e.g. logo or hero) |
| `assets/menu/` | **22 JPG files** — menu item images (filenames are long hashes, e.g. 486505443_653224453981742_2717349209824111003_n.jpg). Used by SAMPLE_MENU and by menu_items table (image_url). |
| `assets/videos/` | **2 MP4 files** — video assets (long hash filenames). Optional hero or promo videos. |

### 2.3 `src/`

| File | Lines (approx) | Purpose |
|------|-----------------|--------|
| `index.js` | ~20 | Entry: ReactDOM.createRoot, renders \<App /\>, imports index.css and reportWebVitals. StrictMode disabled (comment: Supabase async AbortError). |
| `index.css` | ~15 | Global: body margin 0, font stack, code font. Minimal. |
| `App.js` | **~1602** | Main app: Router, AuthProvider, OrderProvider, PasswordGate wrapper. All routes, Header, Footer, Home, MenuPage, ProductPage, CartPage, CheckoutPage, ReservePage, ContactPage, AccountPage, LoginPage, SignUpPage, AdminDashboard (protected), UnauthorizedPage, 404. Injected CSS (INJECT_CSS constant), SAMPLE_MENU array (28 items), useLocalState, Modal, icons, Footer, Header, Hero, Home, MenuPreview, ProductCard, AddToCartButton, MenuPage, ProductPage, CartPage, ReservePage, ContactPage, UnauthorizedPage, HeaderWrapper. |
| `App.css` | (if any) | May be empty or minimal; main styles are in App.js INJECT_CSS. |
| `App.test.js` | (default CRA) | Default test file |
| `AuthContext.js` | **~520** | Auth context: AuthProvider, useAuth. State: user, profile, loading, error. Init: getSession, fetch user_profiles by id then email, JWT app_metadata.user_role fallback. signUp, signIn (with demo accounts), signInWithGoogle, signOut, hasRole, isRole, getRoleDisplayName, createStaffMember. Demo accounts: admin@coqmagic.ma, manager@coqmagic.ma, equipier@coqmagic.ma, client@coqmagic.ma. |
| `OrderContext.js` | **~391** | Order context: OrderProvider, useOrder. State: cart (localStorage coq_cart), customer (localStorage coq_customer), checkoutStep, selectedCity, deliveryAddress, orderNotes, lastOrder, phoneNumber, otpCode, otpSent, isVerifying, verificationError, isLoading, error. Cart: addToCart, removeFromCart, updateQuantity, clearCart. Totals: subtotal, deliveryFee (0), total, minOrder (50 DH), meetsMinimum. Phone: sendOTP, verifyPhone (blacklist check, OTP store/verify, getOrCreateCustomer). placeOrder: creates order via Supabase createOrder or localStorage fallback. resetCheckout. |
| `supabaseClient.js` | **~531** | Supabase client (createClient with REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY). isSupabaseConfigured(). **Orders:** createOrder, getOrders, updateOrderStatus, getOrderByNumber. **Customers:** getOrCreateCustomer, isCustomerBlacklisted, setCustomerBlacklist. **Delivery zones:** getDeliveryZones, getZoneDetails. **Realtime:** subscribeToOrders (postgres_changes on orders). **OTP:** storeOTP, verifyOTP, generateOTP. **Utils:** formatMoroccanPhone. **Users:** getUsers, updateUserRole. **Menu:** getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem (with is_featured in create). |
| `AdminDashboard.js` | **~1200+** | Admin UI: OrdersTab (OrderCard per order: status, advance/cancel, blacklist, WhatsApp link; loadOrders merges Supabase + localStorage; handleStatusChange, handleBlacklist; filter tabs all/pending/confirmed/etc.; stats total/pending/today/revenue), UsersTab (list user_profiles, change role via select), MenuTab (list menu_items, add/edit/delete, is_featured toggle, max 6 featured, replace-featured modal). ConfirmModal. Real-time subscription for new orders. Responsive CSS injection. |
| `CheckoutPage.js` | **~394** | Checkout: step 1 (customer name, phone +212, city Rabat/Salé/Témara/Autre, delivery address), step 2 (recap, confirm), step 3 (success: order number, message "nous vous appelons"). placeOrder(customerName), validation, error display. Uses OrderContext (cart, total, selectedCity, deliveryAddress, phoneNumber, placeOrder, lastOrder, clearCart, etc.). |
| `AccountPage.js` | **~251** | Account: if not logged in → guest prompt (login/signup links, "Continuer sans compte"). If logged in: profile header (avatar, displayName, email, role badge), quick links (Commander → menu, Dashboard if staff, Contact), "Mes Commandes Récentes" from localStorage coq_orders (last 10), Paramètres (sign out). getRoleLabel, getStatusClass, getStatusLabel. |
| `LoginPage.js` | **~216** | Login: email, password, show/hide password, submit → signIn(email, password). Google sign-in button → signInWithGoogle. Links: signup, "Continuer sans compte" → menu. Redirect after login from location.state.from or /. Error display, loading states. |
| `SignUpPage.js` | **~351** | Sign up: fullName, email, phone, password, confirmPassword. Validation (match password, etc.). submit → signUp. Google sign-up. Success state message. Links: login, skip to menu. |
| `ProtectedRoute.js` | **~58** | Route guard: requiredRole (default 'client'), allowedRoles (optional). If loading → spinner. If !isAuthenticated → Navigate to /login. If role check fails → Navigate to /unauthorized. Else render children. |
| `PasswordGate.js` | **~207** | Optional site lock: if REACT_APP_SITE_PASSWORD is set and sessionStorage not unlocked, show full-screen form (password input, "Accéder au site"). On correct password, set sessionStorage and render children. Otherwise render children. |
| `reportWebVitals.js` | (CRA default) | Web vitals reporting |
| `setupTests.js` | (CRA default) | Test setup |
| `logo.svg` | (CRA default) | React logo SVG |

### 2.4 `database/`

| File | Purpose |
|------|--------|
| `schema.sql` | **Reference only** (not run as-is). Defines: customers (id, phone unique, name, email, addresses jsonb, is_verified, is_blacklisted, blacklist_reason, order_count, total_spent, created_at, updated_at), delivery_zones (id, name, name_ar, branch, delivery_fee, min_order, estimated_time, is_active, created_at), menu_items (id, title, title_ar, description, description_ar, category, price, image_url, is_available, is_featured, sort_order, created_at, updated_at), order_status_history (id, order_id FK orders, old_status, new_status, changed_by, notes, created_at), orders (id, order_number unique, customer_id FK customers, customer_name, customer_phone, delivery_address, delivery_zone, delivery_zone_id FK delivery_zones, items jsonb, subtotal, delivery_fee, tax, total, payment_method, payment_status, status, notes, rejection_reason, assigned_to, created_at, confirmed_at, preparing_at, ready_at, delivering_at, delivered_at, cancelled_at), user_profiles (id PK FK auth.users, email unique, full_name, phone, role CHECK admin/manager/equipier/client, branch, is_active, created_at, updated_at). |
| `fix_rls_policies.sql` | Drops existing RLS policies on orders, menu_items, user_profiles, customers, order_status_history, delivery_zones; then **disables RLS** on all these tables (ALTER TABLE ... DISABLE ROW LEVEL SECURITY). |
| `add_featured_column.sql` | Adds is_featured boolean default false to menu_items if not exists. |
| `insert_sample_menu.sql` | Inserts 22 menu items into menu_items (poulet, coquelet, mechoui, grillade, salade, boissons, jus) with title, description, price, category, image_url, is_available. |
| `set_admin_role.sql` | DO block: get auth user id by email (variable the_email e.g. coqmagic.dev@gmail.com), upsert user_profiles (id, email, role admin, timestamps) ON CONFLICT (id), update auth.users raw_app_meta_data set user_role = 'admin'. Notice: user must sign out and sign in again. |

**Note:** Supabase also uses `auth.users` (managed by Supabase Auth). The app does not create an `otp_codes` table in schema.sql but supabaseClient uses it (phone, code, expires_at); it must exist in the project.

---

## 3. Routes and Pages (Exact List)

| Route | Component(s) | Access | Description |
|-------|--------------|--------|-------------|
| `/` | HeaderWrapper, Home, Footer | Public | Home page: Hero, MenuPreview (6 items), Testimonials (2-row carousel desktop + horizontal scroll mobile), Locations (4 cards with Google Maps iframe, phone, address). |
| `/menu` | HeaderWrapper, MenuPage, Footer | Public | Full menu: title "Notre Menu", search bar, category filters (Tous, Poulets Rôtis, Coquelets, Méchouis, Grillades, etc.), results count, menu grid (ProductCard per item). Data: Supabase getMenuItems() or fallback SAMPLE_MENU. |
| `/product/:id` | HeaderWrapper, ProductPage, Footer | Public | Product detail: item from SAMPLE_MENU by id (or "Non trouvé"), image, title, desc, price DH, quantity selector, Add to cart, modal "X ajouté au panier", links Voir le Panier / Retour au Menu. |
| `/cart` | HeaderWrapper, CartPage, Footer | Public | Cart: list of items (title, price × qty, +/−, remove), summary (subtotal, "Taxes 10%", total), links Procéder au Paiement, Continuer les Achats. Empty state: "Votre panier est vide", link to menu. |
| `/checkout` | HeaderWrapper, CheckoutPage, Footer | Public | Checkout: step 1 (name, phone +212, city, address), step 2 (recap, confirm), step 3 (success with order number, "nous vous appelons"). Redirect to /cart if cart empty. |
| `/reserve` | HeaderWrapper, ReservePage, Footer | Public | Reservation form: name, phone, date, time, guests (default 2), notes. Submit → save to localStorage coq_reservations, show modal. List of reservations below (localStorage only). |
| `/contact` | HeaderWrapper, ContactPage, Footer | Public | Contact form: name, email/phone, message. Submit → save to localStorage coq_messages, show thank-you message. List of messages below (localStorage only). |
| `/account` | HeaderWrapper, AccountPage, Footer | Public | Account: if guest → login/signup prompt; if logged in → profile, role, links (Commander, Dashboard if staff, Contact), order history (last 10 from localStorage), sign out. |
| `/login` | LoginPage only | Public | Login form (email, password, Google), redirect after login, link to signup and "Continuer sans compte". |
| `/signup` | SignUpPage only | Public | Sign-up form (fullName, email, phone, password, confirm), Google, success state, link to login. |
| `/admin` | ProtectedRoute(requiredRole=equipier), HeaderWrapper, AdminDashboard, Footer | Staff only (equipier or higher) | Dashboard: tabs Orders, Users, Menu. Orders: list, filters by status, stats, status actions, blacklist, WhatsApp. Users: list, change role. Menu: CRUD, featured (max 6). Real-time new orders. |
| `/unauthorized` | HeaderWrapper, UnauthorizedPage, Footer | Public | Message "Accès Refusé", link Retour à l'accueil. |
| `*` (404) | HeaderWrapper, div "404 - Page Not Found", Footer | Public | Generic 404. |

---

## 4. Features (Detailed)

### 4.1 Public Website

- **Home:** Hero section (title "Coq Magic", subtitle grillades au feu de bois, CTA Réserver / Voir le Menu, badge "Livraison GRATUITE"), hero card (spécialités: Poulets Rôtis, Coquelets, Méchouis, horaire 10:00–23:00). Section "Les Recommandations" with MenuPreview (6 items from DB featured or first 6, else SAMPLE_MENU). Section "Avis de Nos Clients" (testimonials: 2-row infinite carousel desktop, horizontal scroll mobile). Section "Nos Localisations" (4 cards: Hassan, Agdal, Hay Riad, Salé — each with Google Maps iframe, address, phone). Footer: logo, social (Facebook, Instagram, email restocoq.nk@gmail.com), Liens Rapides (Menu, Réserver, Contact, Compte, Accès Staff), Horaires (Lundi–Jeudi 10–23, Vendredi–Samedi 10–00, Dimanche 10–22), Contact (4 locations with phone, email).
- **Menu:** Load items from Supabase getMenuItems() or SAMPLE_MENU. Search by text (title/desc). Filter by category (Tous, Poulets Rôtis, Coquelets, Méchouis, Grillades, Accompagnements, Salades, Boissons, Jus Frais, Menus). Display count and "Réinitialiser les filtres". Grid of ProductCards (image, title, desc, price DH, Détails, Add to cart). Empty state if no match.
- **Product detail:** Single item by id from SAMPLE_MENU (or "Non trouvé"). Image, title, description, price, quantity 1–99, Add to cart → modal "X × Title ajouté au panier", links to cart and menu.
- **Cart:** Persisted in localStorage (coq_cart). List: title, price × qty, +/−, remove. Summary: subtotal, "Taxes (10%)" (total*0.1), total. Buttons: Procéder au Paiement, Continuer les Achats. (Note: Checkout uses OrderContext total without tax; cart page shows tax for display only.)
- **Checkout:** Two-step form. Step 1: Nom complet, Téléphone (+212 prefix), Ville (Rabat, Salé, Témara, Autre), Adresse exacte. Validation: name, phone length, city, address, meetsMinimum (50 DH). Step 2: Recap (cart lines, total, contact, address). Confirm → placeOrder(customerName). Order sent to Supabase createOrder or localStorage coq_orders. Success: order number, text "Un membre de notre équipe vous contactera...", link Retour à l'accueil.
- **Reservations:** Form (name, phone, date, time, guests, notes). Stored in localStorage coq_reservations. List displayed below; no Supabase table.
- **Contact:** Form (name, contact, message). Stored in localStorage coq_messages. List displayed below; no Supabase table.
- **Account:** If not logged in: avatar, "Bienvenue", text, buttons Se connecter / Créer un compte, link "Continuer sans compte". If logged in: avatar, name, email, role badge, cards (Commander, Dashboard if staff, Contact), section "Mes Commandes Récentes" (last 10 from coq_orders), Paramètres (Déconnexion). Order history is from localStorage only (not filtered by user in this version).

### 4.2 Authentication

- **Sign up:** Email, password, full name, phone. Supabase signUp; then insert user_profiles (id, email, full_name, phone, role client) if not exists. Demo mode: fake user in localStorage.
- **Sign in:** Email, password. Demo accounts (admin@coqmagic.ma etc.) checked first and stored in localStorage; else Supabase signInWithPassword. 10s timeout.
- **Google:** signInWithGoogle → Supabase OAuth, redirectTo origin. Profile loaded after callback via onAuthStateChange.
- **Profile source:** Session from Supabase; profile from user_profiles (by id, then by email). Role from JWT app_metadata.user_role if present, else user_profiles.role, else 'client'.
- **Sign out:** Clear user/profile state, supabase.auth.signOut(), remove Supabase-related and coq_auth from localStorage.
- **Roles:** admin, manager, equipier, client. Hierarchy: admin ≥ manager ≥ equipier ≥ client. hasRole(requiredRole), isRole(role). Admin can createStaffMember (Supabase admin createUser + user_profiles insert).

### 4.3 Admin Dashboard

- **Access:** ProtectedRoute requiredRole="equipier" (so equipier, manager, admin). Login redirect if not authenticated; /unauthorized if authenticated but role &lt; equipier.
- **Orders tab:** Load orders: getOrders() from Supabase, merge with localStorage coq_orders (Supabase wins by id), sort by created_at desc. Filter tabs: all, pending, confirmed, preparing, ready, delivering, delivered, cancelled. Stats: total orders, pending count, today count, revenue (sum total). Each order card: status badge, time ago, customer name, phone, total DH, item count; expand: address, items list (qty×name, price; note: API sends title but card displays item.name — may show undefined unless fixed), actions: advance status (pending→confirmed→…→delivered), Cancel, Blacklist customer, WhatsApp link (wa.me/212...). Confirmation modals for advance, cancel, blacklist. Real-time: subscribeToOrders adds new orders to list and can play /notification.mp3.
- **Users tab:** getUsers() → list user_profiles. Each row: name/email, role badge, dropdown to change role (client, equipier, manager, admin). updateUserRole(userId, newRole). Confirm modal before change.
- **Menu tab:** getMenuItems() → list. Buttons: Ajouter, Actualiser. Add/Edit modal: title, description, price, category (dropdown), image_url, is_featured checkbox. createMenuItem, updateMenuItem, deleteMenuItem (with confirm). Featured: max 6; if user marks 7th, modal to replace one of the 6. Categories in form: poulet, coquelet, mechoui, grillade, accompagnements, salade, boissons, jus, desserts, menus.

### 4.4 Order Flow (Backend)

- **Create order:** supabase.from('orders').insert({ order_number COQ-YYYYMMDD-XXXX, customer_name, customer_phone, delivery_address, delivery_zone, items (array of {id, title, price, qty}), subtotal, delivery_fee, total, payment_method COD, notes, status 'pending' }).select().single(). On failure or timeout (10s), order saved to localStorage coq_orders.
- **Get orders:** supabase.from('orders').select('*').order('created_at', { ascending: false }), optional filter by status.
- **Update status:** update order set status (and confirmed_at / delivered_at when applicable), by id.
- **Blacklist:** customers table update is_blacklisted by phone.
- **OTP:** storeOTP (delete old, insert phone, code, expires_at +5 min), verifyOTP (select, delete, update customers is_verified). generateOTP 6-digit. In checkout flow OTP can be used; current CheckoutPage does not show OTP step (simplified flow).

### 4.5 Data and Storage

- **Supabase tables used:** orders, customers, delivery_zones, menu_items, user_profiles, otp_codes (and auth.users). order_status_history exists in schema but app does not write to it.
- **localStorage keys:** coq_cart, coq_customer, coq_orders, coq_reservations, coq_messages, coq_auth (demo auth), coq_demo_users (demo staff). coq_magic_access used by PasswordGate in sessionStorage.
- **Sample menu (fallback):** 28 items in SAMPLE_MENU in App.js: ids 101–103 (poulets), 201–202 (coquelets), 301–303 (mechouis), 401–403 (grillades), 501–503 (salades), 601–605 (boissons), 701–703 (jus). Each: id, title, cat, desc, price, img path under /assets/menu/....

---

## 5. UI and Content Details

- **Branding:** "Coq" + "Magic" (accent color), grillades au feu de bois, méchoui, poulets rôtis, coquelets. French only.
- **Locations:** Hassan (Rabat), Agdal (Rabat), Hay Riad (Rabat), Salé (Hay Salam). Phones: 0537206596, 0537777778, 0537563906, 0537801100. Email restocoq.nk@gmail.com. Social: facebook.com/coqmagicrestaurant, instagram.com/coqmagic.
- **Delivery:** Free (deliveryFee 0). Min order 50 DH. Cities in checkout: Rabat, Salé, Témara, Autre.
- **Payment:** COD only (payment_method 'COD').
- **Order number format:** COQ-YYYYMMDD-XXXX (e.g. COQ-20260131-A3B2).

---

## 6. Technical Summary

- **Frontend:** React 19, React Router 7, Context (Auth, Order). No Redux. No TypeScript.
- **Backend:** Supabase (PostgreSQL, Auth, Realtime). Env: REACT_APP_SUPABASE_URL, REACT_APP_SUPABASE_ANON_KEY. Optional: REACT_APP_SITE_PASSWORD for PasswordGate.
- **Styling:** CSS-in-JS via large INJECT_CSS string in App.js (mobile-first breakpoints 320px–1400px+). Additional injected CSS in LoginPage, SignUpPage, AccountPage, AdminDashboard.
- **Responsive:** Mobile menu (hamburger), stacked hero on small screens, grid columns 1–3 for menu, testimonial carousel vs horizontal scroll, location cards horizontal scroll.
- **Assets:** 1 PNG, 22 menu JPGs, 2 MP4s in public/assets. Favicon, logo192, logo512 in public.

---

## 7. Known Gaps / Notes for Pricing

- **Reservations and contact:** Stored only in localStorage; no Supabase tables or backend. Admin cannot see them centrally.
- **Account order history:** Reads from localStorage coq_orders (last 10); not filtered by user and not from Supabase. So "Mes Commandes Récentes" is generic/local.
- **Admin order card:** Displays `item.name` for line items; API sends `item.title`. May show undefined unless backend or frontend is aligned.
- **Cart page:** Shows "Taxes (10%)" and total×1.1; OrderContext/checkout use total without tax. Inconsistency.
- **Product detail:** Item resolved from SAMPLE_MENU by id; if menu comes only from Supabase, product/:id for DB items may need to fetch by id.
- **RLS:** fix_rls_policies.sql disables RLS on all tables. For production, policies should be defined and re-enabled.
- **otp_codes table:** Not in schema.sql; must be created in Supabase (phone, code, expires_at) if OTP flow is used.
- **index.html title/meta:** Still "React App" and generic description; not SEO-optimized for Coq Magic.
- **manifest.json:** Still "React App" / "Create React App Sample"; not branded.

---

## 8. Line Counts (Approximate)

| File | Approx. Lines |
|------|----------------|
| App.js | 1602 |
| AdminDashboard.js | 1200+ |
| AuthContext.js | 520 |
| supabaseClient.js | 531 |
| OrderContext.js | 391 |
| CheckoutPage.js | 394 |
| SignUpPage.js | 351 |
| AccountPage.js | 251 |
| LoginPage.js | 216 |
| PasswordGate.js | 207 |
| ProtectedRoute.js | 58 |
| index.js | ~20 |
| index.css | ~15 |

Total application code (excluding tests, reportWebVitals, setupTests): **on the order of 6,000+ lines** (including inline CSS and comments).

---

## 9. What Is Delivered (Checklist for Buyer)

- [x] Multi-page restaurant website (Home, Menu, Product, Cart, Checkout, Reservations, Contact, Account)
- [x] Online ordering with persistence (Supabase + localStorage fallback)
- [x] Checkout with name, phone, city, address, min order, order number
- [x] Customer authentication (email/password + Google), sign up, login, logout
- [x] Role-based access (admin, manager, equipier, client) and profile from DB + JWT
- [x] Staff dashboard: orders (list, filter, status update, blacklist, WhatsApp), users (list, change role), menu (CRUD, featured)
- [x] Real-time new orders (Supabase subscription)
- [x] Menu from database with search and category filter; fallback sample menu
- [x] Responsive layout (mobile-first, breakpoints documented)
- [x] French UI, DH, Moroccan phone format, 4 locations, real contact info
- [x] Database schema and SQL scripts (schema, RLS fix, featured column, sample menu, set admin role)
- [ ] Reservations and contact stored in database (currently localStorage only)
- [ ] Order history in account page from Supabase per user (currently localStorage last 10)
- [ ] SEO (title/meta) and PWA manifest customized for Coq Magic
- [ ] RLS policies defined and enabled (currently disabled in fix script)

---

This document is the **full specification** of the Coq Magic project. Use it to assess scope, features, and technical effort for pricing or handover.
