/*
Coq Magic — Full React Frontend (single-file app)

How to use:
1. Create a React project (recommended):
   npx create-react-app coqmagic
   cd coqmagic
2. Replace src/App.js with this file's content, or create src/App.jsx and import it in index.js
3. Put the provided wallpaper image(s) in public/assets/ (important):
   - public/assets/Grand Restaurant WordPress (1).jfif
   - public/assets/Pastry Social Media Design.jfif  (optional)
   NOTE: If you don't have those, the app will use Unsplash fallbacks automatically.
4. Install react-router-dom:
   npm install react-router-dom
5. Run:
   npm start

What this app includes (front-end, no backend required):
- Multi-page React app with routing: Home, Full Menu, Product Detail, Reservations, Cart, Admin panel
- Persistent cart, orders, reservations and messages using localStorage to simulate a backend
- Beautiful modern UI with responsive layout, hero wallpaper (keeps your wallpaper with fallback), dynamic menu with many items
- Add to cart, view cart panel, fake checkout (creates saved order with ID)
- Reservation form + admin list
- Admin page protected by a simple client-side password (for dev only)
- Simple SVG logo generated for "Coq Magic"

Design notes: CSS is injected from JS so no extra files are needed. Replace assets in public/assets to change the wallpaper.
*/

import React, { useEffect, useState, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { OrderProvider, useOrder } from './OrderContext';
import { AuthProvider, useAuth } from './AuthContext';
import CheckoutPage from './CheckoutPage';
import AdminDashboard from './AdminDashboard';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import ProtectedRoute from './ProtectedRoute';
import AccountPage from './AccountPage';
import PasswordGate from './PasswordGate';
import { submitContactWithRecaptcha, isSupabaseConfigured } from './supabaseClient';

// ---------- Styling injection (keeps file portable) ----------
const INJECT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Unbounded:wght@600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
@keyframes fadeInUp{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeInDown{from{opacity:0;transform:translateY(-40px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideInLeft{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideInRight{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
@keyframes glow{0%,100%{filter:drop-shadow(0 0 5px rgba(0,0,0,0.1))}50%{filter:drop-shadow(0 0 10px rgba(0,0,0,0.2))}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.7}}
@keyframes carouselScrollLeft{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
@keyframes carouselScrollRight{0%{transform:translateX(-100%)}100%{transform:translateX(0)}}
@keyframes carouselScrollLeftSlow{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes carouselScrollRightSlow{0%{transform:translateX(-50%)}100%{transform:translateX(0)}}
@keyframes carouselScrollCenter{0%{transform:translateX(-200px)}50%{transform:translateX(0)}100%{transform:translateX(200px)}}
@keyframes fireFlicker{0%{text-shadow:0 0 10px rgba(220,20,20,0.4),0 0 20px rgba(220,20,20,0.2);opacity:0.85}25%{text-shadow:0 0 20px rgba(220,20,20,0.6),0 0 30px rgba(255,100,0,0.3);opacity:1}50%{text-shadow:0 0 15px rgba(220,20,20,0.5),0 0 25px rgba(220,20,20,0.2);opacity:0.9}75%{text-shadow:0 0 25px rgba(255,140,66,0.4),0 0 35px rgba(220,20,20,0.3);opacity:1}100%{text-shadow:0 0 10px rgba(220,20,20,0.4),0 0 20px rgba(220,20,20,0.2);opacity:0.85}}
:root{--bg:#0a0a0a;--card:#1a1a1a;--muted:#999999;--accent:#dc1414;--accent2:#ff3333;--gold:#e63946;--white:#ffffff;--dark-overlay:rgba(10,10,10,0.95);--luxury-dark:#1f1f1f;--text:#ffffff;--border:#2a2a2a;--nav-bg:rgba(10,10,10,0.5);--card-shadow:rgba(0,0,0,0.2);--hero-overlay:rgba(0,0,0,0.7)}
*{box-sizing:border-box}
html,body,#root{height:100%;scroll-behavior:smooth}
body{margin:0;font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;letter-spacing:-0.3px}
.app{min-height:100vh;display:flex;flex-direction:column;background:var(--bg)}
.header{position:sticky;top:0;z-index:95;background:transparent;border:none;box-shadow:none;backdrop-filter:none;padding:0}
.nav{max-width:1600px;margin:0 auto;padding:20px 60px;display:flex;align-items:center;justify-content:space-between;gap:60px;background:var(--nav-bg);backdrop-filter:blur(20px);border-bottom:1px solid rgba(220,20,20,0.1);margin-bottom:0}
.brand{display:flex;gap:14px;align-items:center;color:var(--text);font-weight:900;font-size:20px;letter-spacing:-0.5px;font-family:'Unbounded',sans-serif;transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);cursor:pointer;text-decoration:none;position:relative}
.brand::after{content:'';position:absolute;bottom:-8px;left:0;width:0;height:1px;background:linear-gradient(90deg,var(--accent),transparent);transition:width 0.4s ease}
.brand:hover{color:var(--accent);transform:translateX(2px)}
.brand:hover::after{width:40px}
.logo-svg{width:44px;height:44px;animation:glow 4s ease-in-out infinite}
.nav-links{display:flex;gap:52px;align-items:center;flex:1;justify-content:center}
.nav-links a{color:var(--text);text-decoration:none;font-weight:400;font-size:13px;transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);position:relative;padding:10px 0;letter-spacing:1.2px;text-transform:uppercase;opacity:0.75}
.nav-links a::before{content:'';position:absolute;bottom:-2px;left:50%;width:0;height:1px;background:linear-gradient(90deg,transparent,var(--accent),transparent);transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);transform:translateX(-50%)}
.nav-links a:hover{opacity:1;color:var(--accent);text-shadow:0 0 8px rgba(220,20,20,0.3);animation:fireFlicker 0.6s ease-in-out}
.nav-links a:hover::before{width:100%;left:50%}
.cta{background:linear-gradient(135deg,var(--accent),var(--gold));padding:12px 28px;border-radius:12px;color:#ffffff;font-weight:900;border:0;cursor:pointer;transition:all 0.35s cubic-bezier(0.34,1.56,0.64,1);box-shadow:0 6px 20px rgba(255,140,66,0.25);font-size:15px;font-family:'Unbounded',sans-serif;letter-spacing:0.6px;display:inline-flex;align-items:center;gap:10px;position:relative;text-decoration:none}
.cta:hover{transform:translateY(-4px);box-shadow:0 8px 30px rgba(220,20,20,0.4);background:linear-gradient(135deg,#dc1414,#e63946)}
.cart-nav-btn{color:var(--accent);background:rgba(220,20,20,0.05);padding:12px 16px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);text-decoration:none;border:1px solid rgba(220,20,20,0.3);position:relative}
.cart-nav-btn:hover{background:rgba(220,20,20,0.15);border-color:rgba(220,20,20,0.6);transform:scale(1.08);box-shadow:0 6px 20px rgba(220,20,20,0.25)}

/* Hero - Modern Advanced Design */
.hero{height:100vh;min-height:700px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:linear-gradient(to bottom, transparent, rgba(0,0,0,0.8)), linear-gradient(135deg,#0a0a0a 0%,#1a1a1a 50%,#0f0f0f 100%)}
.hero-inner{max-width:1400px;margin:0 auto;padding:0 80px;display:grid;grid-template-columns:1fr 1fr;gap:120px;align-items:center;width:100%;z-index:2}
.hero-title{font-family:'Playfair Display',serif;color:var(--text);font-size:92px;font-weight:900;margin:0;padding:0;letter-spacing:-1px;line-height:1.0;animation:slideInLeft 1s ease-out;text-shadow:none;display:block;padding-bottom:12px}
.hero-desc{color:#f0f0f0;max-width:600px;font-size:18px;line-height:1.8;animation:fadeInUp 1s ease-out 0.2s both;font-weight:400;margin:20px 0 32px;letter-spacing:0.2px;text-shadow:0 2px 8px rgba(0,0,0,0.3)}
.hero-buttons{display:flex;gap:16px;margin-top:28px;animation:fadeInUp 1s ease-out 0.3s both;flex-wrap:wrap}
.hero-card{background:rgba(255,255,255,0.7);padding:60px;border-radius:24px;box-shadow:0 20px 60px rgba(255,140,66,0.08);backdrop-filter:blur(20px);border:2px solid rgba(255,140,66,0.15);animation:slideInRight 1s ease-out;min-height:fit-content;display:flex;flex-direction:column;justify-content:flex-start;position:relative;overflow:hidden;align-self:center}
.hero-card::before{content:'';position:absolute;top:0;right:0;width:200px;height:200px;background:radial-gradient(circle,rgba(255,140,66,0.1),transparent);border-radius:50%;z-index:1}
.hero-card h4{margin:0;color:var(--accent);font-size:11px;text-transform:uppercase;letter-spacing:4px;margin-bottom:20px;font-weight:800;font-family:'Unbounded',sans-serif;position:relative;z-index:2}
.hero-card strong{color:var(--text);font-size:24px;display:block;margin-bottom:16px;position:relative;z-index:2}

/* sections - Modern Advanced Design */
.container{max-width:1400px;margin:0 auto;padding:100px 80px;scroll-margin-top:100px}
section{scroll-margin-top:100px}
.section-title{display:flex;align-items:end;justify-content:space-between;margin-bottom:48px}
.section-title h2{margin:0;color:var(--text);font-family:'Playfair Display',serif;font-size:56px;font-weight:900;letter-spacing:-0.5px}
.section-subtitle{color:var(--muted);font-size:16px;margin-top:12px;font-weight:400;letter-spacing:0.2px}
.menu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:40px;margin-top:60px}
.card{background:var(--card);border-radius:16px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.05);transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);overflow:hidden;position:relative}
.card::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--accent),var(--gold));transform:scaleX(0);transform-origin:left;transition:transform 0.4s;z-index:1}
.card:hover{transform:translateY(-12px);border-color:rgba(255,140,66,0.3);box-shadow:0 16px 40px rgba(255,140,66,0.12)}
.card:hover::before{transform:scaleX(1)}
.card:active{transform:translateY(-8px)}
.thumb{height:200px;border-radius:14px;overflow:hidden;margin-bottom:20px;background:linear-gradient(135deg,#1a1a1a,#0f0f0f)}
.thumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.3s}
.card:hover .thumb img{transform:scale(1.08)}
.card h3{margin:16px 0 12px;color:var(--text);font-weight:800;font-size:20px;line-height:1.3}
.card-desc{color:var(--muted);font-size:14px;margin-bottom:18px;line-height:1.6;font-weight:400}
.price{color:var(--accent);font-weight:900;margin-top:20px;font-size:26px}
.actions{display:flex;gap:12px;margin-top:20px}
.actions .btn{flex:1}
.btn{padding:12px 22px;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer;font-weight:700;transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);font-size:14px;letter-spacing:0.3px;text-decoration:none;display:inline-block;position:relative;overflow:hidden}
.btn::before{content:'';position:absolute;top:50%;left:50%;width:0;height:0;border-radius:50%;background:rgba(255,255,255,0.1);transform:translate(-50%,-50%);transition:width 0.6s,height 0.6s;z-index:0}
.btn:hover::before{width:300px;height:300px}
.btn:hover{background:var(--luxury-dark);border-color:rgba(220,20,20,0.25);transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,0.06)}
.btn:active{transform:translateY(0)}
.btn > *{position:relative;z-index:1}
.btn.primary{background:linear-gradient(135deg,var(--accent),var(--gold));border:0;color:#ffffff;font-weight:900;box-shadow:0 4px 15px rgba(255,140,66,0.2);font-family:'Unbounded',sans-serif;letter-spacing:0.5px;text-decoration:none;position:relative;overflow:hidden}
.btn.primary::after{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent);transition:left 0.5s}
.btn.primary:hover::after{left:100%}
.btn.primary:hover{box-shadow:0 6px 25px rgba(220,20,20,0.35);transform:translateY(-3px);background:linear-gradient(135deg,#dc1414,#e63946)}
.btn.primary:active{transform:translateY(-1px)}

/* cart */
.cart-button{position:fixed;right:48px;bottom:48px;background:linear-gradient(135deg,var(--accent),var(--gold));color:#ffffff;padding:14px 24px;border-radius:12px;z-index:120;display:flex;gap:10px;align-items:center;font-weight:900;box-shadow:0 6px 20px rgba(255,140,66,0.25);transition:all 0.3s;cursor:pointer;font-size:14px;font-family:'Unbounded',sans-serif;letter-spacing:0.4px}
.cart-button:hover{transform:translateY(-4px);box-shadow:0 8px 30px rgba(255,140,66,0.4)}
.cart-panel{position:fixed;right:48px;bottom:120px;width:420px;max-height:70vh;background:var(--card);border-radius:16px;padding:28px;box-shadow:0 15px 50px rgba(0,0,0,0.1);overflow:auto;display:none;z-index:120;border:1px solid var(--border)}

/* product page */
.product-page{display:grid;grid-template-columns:1fr 480px;gap:80px;align-items:start}
.product-hero{border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(255,140,66,0.08)}
.product-hero img{width:100%;height:100%;object-fit:cover}

/* forms */
.form{background:var(--card);padding:48px;border-radius:16px;border:1px solid var(--border);box-shadow:0 8px 24px rgba(0,0,0,0.04)}
.form input,.form textarea,.form select{width:100%;padding:14px 18px;border-radius:10px;border:2px solid var(--border);background:var(--luxury-dark);color:var(--text);margin-bottom:18px;font-size:15px;transition:all 0.3s;font-family:inherit;font-weight:500;letter-spacing:0.1px}
.form input::placeholder,.form textarea::placeholder{color:var(--muted)}
.form input:focus,.form textarea:focus,.form select:focus{outline:none;border-color:var(--accent);background:var(--card);box-shadow:0 0 0 4px rgba(255,140,66,0.1)}

/* admin */
.admin{display:grid;grid-template-columns:1fr 1fr;gap:48px}

/* Modal */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:500;backdrop-filter:blur(4px)}
.modal{background:var(--card);border-radius:16px;padding:28px;max-width:420px;width:90%;box-shadow:0 12px 40px rgba(0,0,0,0.2);border:1px solid var(--border);animation:slideInUp 0.2s ease-out;pointer-events:auto}
.modal h2{margin:0 0 16px;color:var(--text);font-size:28px;font-weight:900}
.modal p{margin:0 0 24px;color:var(--muted);line-height:1.6;font-size:15px}
.modal-actions{display:flex;gap:12px;justify-content:flex-end}
.modal-actions .btn{margin:0}

/* Testimonials */
.testimonials-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:40px;margin-top:60px}
.testimonial{background:rgba(30,30,30,0.6);backdrop-filter:blur(10px);padding:40px;border-radius:16px;border-left:none;transition:all 0.3s;border:1px solid rgba(255,255,255,0.05);position:relative;box-shadow:0 8px 30px rgba(0,0,0,0.2)}
.testimonial::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--accent),var(--gold));opacity:0;transition:opacity 0.3s}
.testimonial:hover{transform:translateY(-10px);border-color:rgba(255,140,66,0.2);box-shadow:0 12px 36px rgba(255,140,66,0.1)}
.testimonial:hover::before{opacity:1}
.testimonial-stars{color:var(--accent);font-size:18px;margin-bottom:16px;letter-spacing:2px;font-weight:900}
.testimonial-text{color:#e0e0e0;font-size:16px;line-height:1.7;margin-bottom:20px;font-weight:400}
.testimonial-author{color:var(--accent);font-weight:900;font-size:15px;font-family:'Unbounded',sans-serif;letter-spacing:0.3px}
.testimonial-role{color:var(--muted);font-size:13px;margin-top:6px;font-weight:400}

/* banner */
.banner{background:linear-gradient(135deg,var(--accent),var(--gold));padding:32px 24px;border-radius:16px;margin-bottom:40px;color:var(--white);text-align:center;box-shadow:0 10px 40px rgba(198,127,61,0.3)}
.banner{background:linear-gradient(135deg,var(--accent),var(--gold));padding:32px 24px;border-radius:16px;margin-bottom:40px;color:var(--white);text-align:center;box-shadow:0 10px 40px rgba(198,127,61,0.3)}
.footer-banner{margin-top:0;padding:0;position:relative;overflow:hidden;border-radius:16px;min-height:300px;display:flex;align-items:center;justify-content:center;box-shadow:0 20px 60px rgba(0,0,0,0.3)}
.banner h3{margin:0 0 8px;font-size:28px;font-weight:900}
.banner p{margin:0;opacity:0.95;font-size:16px}

/* footer */
.footer{background:#0d0d0d;border-top:1px solid rgba(255,255,255,0.05);padding:80px 80px 40px;margin-top:auto}
.footer-content{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:80px}
.footer-section h4{color:var(--accent);font-weight:900;margin-bottom:24px;font-size:16px;font-family:'Unbounded',sans-serif;letter-spacing:0.8px;text-transform:uppercase}
.footer-section p{color:var(--muted);font-size:14px;line-height:2;font-weight:400;letter-spacing:0.1px}
.footer-links{display:flex;flex-direction:column;gap:12px}
.footer-links a{color:var(--muted);text-decoration:none;transition:all 0.3s;font-size:14px;font-weight:500;letter-spacing:0.1px}
.footer-links a:hover{color:var(--accent);transform:translateX(4px)}
.footer-bottom{border-top:1px solid var(--border);margin-top:60px;padding-top:40px;text-align:center;color:var(--muted);font-size:13px;letter-spacing:0.1px}
.social-links{display:flex;gap:12px;margin-top:20px}
.social-links a{width:44px;height:44px;border-radius:10px;background:var(--luxury-dark);display:flex;align-items:center;justify-content:center;color:var(--accent);transition:all 0.3s;border:2px solid var(--border);font-weight:800;font-size:18px}
.social-links a:hover{background:var(--accent);color:var(--white);transform:translateY(-4px);box-shadow:0 6px 20px rgba(255,140,66,0.2);border-color:var(--accent)}

/* Desktop Testimonials - Animated Carousel (hidden on mobile) */
.testimonials-desktop{display:block}
.testimonials-mobile{display:none}
.testimonials-desktop .testimonial-row{position:relative;overflow:hidden;margin-bottom:24px;height:220px}
.testimonials-desktop .testimonial-scroll{display:flex;gap:24px;width:fit-content}
.testimonials-desktop .testimonial-card{flex:0 0 380px;background:linear-gradient(135deg,rgba(220,20,20,0.15),rgba(230,57,70,0.1));padding:24px 20px;border-radius:14px;border:2px solid rgba(220,20,20,0.2);box-shadow:0 8px 24px rgba(220,20,20,0.12);backdrop-filter:blur(10px)}
.testimonial-text{color:var(--text);opacity:0.9}

/* MOBILE-FIRST MODERN MINIMALIST DESIGN (max-width: 768px) */
/* ========================================================================== */

/* Default Grids (Desktop) */
.locations-grid{grid-template-columns:repeat(4,1fr)}
.col-2-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px}
.cart-page-grid{display:grid;grid-template-columns:1fr 380px;gap:32px}
.account-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start;margin-top:40px}

/* Default Grids (Desktop) */
.locations-grid{grid-template-columns:repeat(4,1fr)}
.col-2-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px}
.cart-page-grid{display:grid;grid-template-columns:1fr 380px;gap:32px}
.account-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start;margin-top:40px}

/* Mobile Menu */
.mobile-menu-toggle{display:none;background:transparent;border:none;color:var(--text);cursor:pointer;padding:8px;font-size:24px;z-index:100}
.mobile-menu{position:fixed;top:0;left:0;width:100%;height:100vh;background:rgba(10,10,10,0.98);backdrop-filter:blur(20px);z-index:99;display:none;flex-direction:column;padding:80px 24px 24px;overflow-y:auto}
.mobile-menu.active{display:flex}
.mobile-menu-close{position:absolute;top:20px;right:20px;background:transparent;border:none;color:var(--text);font-size:32px;cursor:pointer;padding:8px;width:48px;height:48px;display:flex;align-items:center;justify-content:center;border-radius:12px;transition:all 0.3s}
.mobile-menu-close:hover{background:rgba(220,20,20,0.1);color:var(--accent)}
.mobile-menu-links{display:flex;flex-direction:column;gap:8px;margin-top:40px}
.mobile-menu-links a{color:var(--text);text-decoration:none;font-size:18px;font-weight:600;padding:16px 20px;border-radius:12px;transition:all 0.3s;border:2px solid transparent;text-transform:uppercase;letter-spacing:1px}
.mobile-menu-links a:hover{background:rgba(220,20,20,0.1);border-color:rgba(220,20,20,0.3);color:var(--accent);transform:translateX(8px)}

/* Utility Classes */
.desktop-only{display:flex}

@media (max-width:768px){
  /* Hide desktop-only elements on mobile */
  .desktop-only{display:none!important}
  /* Navigation - Mobile */
  .nav{padding:12px 20px;gap:16px;background:rgba(10,10,10,0.95);backdrop-filter:blur(20px);border-bottom:1px solid rgba(220,20,20,0.15)}
  .brand{font-size:16px;gap:8px}
  .brand img{width:48px;height:48px}
  .nav-links{display:none}
  .mobile-menu-toggle{display:block}
  .cart-nav-btn{padding:10px 12px;border-radius:10px;min-width:48px;min-height:48px;display:flex;align-items:center;justify-content:center}
  
  /* Hero - Mobile Optimized */
  .hero{height:auto;min-height:100vh;padding:100px 0 60px}
  .hero-title{font-size:42px;line-height:1.1;margin-bottom:16px;letter-spacing:-0.5px}
  .hero-desc{font-size:16px;line-height:1.6;margin:16px 0 24px;color:#e8e8e8;max-width:100%;padding:0}
  
  .hero-inner{grid-template-columns:1fr;padding:0 20px;gap:40px;max-width:100%}
  .hero .left{text-align:center;width:100%}
  .hero-buttons{flex-direction:column;gap:12px;margin-top:24px;width:100%}
  .hero-buttons .btn{width:100%;padding:16px 24px;font-size:15px;font-weight:800;border-radius:14px;min-height:52px}
  .hero-card{display:none}
  
  /* Sections - Full width on mobile */
  .container{padding:40px 20px;max-width:100%}
  .section-title{flex-direction:column;align-items:flex-start;gap:12px;margin-bottom:32px}
  .section-title h2{font-size:30px;line-height:1.2}
  .section-subtitle{font-size:14px;margin-top:8px;color:var(--muted)}
  
  /* Menu Grid - Mobile - Compact 2-Column Design */
  .menu-grid{grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
  .card{padding:0;border-radius:12px;overflow:hidden;background:var(--card);border:1px solid var(--border);transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1);position:relative;display:flex;flex-direction:column}
  
  .thumb{height:120px;border-radius:0;margin-bottom:0;overflow:hidden;position:relative}
  .card h3{font-size:14px;margin:10px 10px 4px;font-weight:800;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .card-desc{display:none} /* Hide description on mobile cards to save space */
  .price{font-size:16px;margin:4px 10px 10px;font-weight:900;color:var(--accent)}
  
  .actions{display:flex;gap:6px;margin:0 8px 12px;flex-direction:column}
  .actions .btn{padding:8px;font-size:12px;font-weight:700;min-height:32px;border-radius:8px}
  
  /* Locations Mobile */
  /* Locations Mobile (Cleaned) */
  /* .locations-grid definition moved to main mobile block below to avoid duplication */
  
  /* Testimonials - Mobile */
  .testimonials-grid{grid-template-columns:1fr;gap:20px;margin-top:32px}
  .testimonial{padding:24px;border-radius:16px}
  .testimonial-stars{font-size:16px;margin-bottom:12px}
  .testimonial-text{font-size:14px;line-height:1.6;margin-bottom:16px}
  .testimonial-author{font-size:14px;font-weight:800}
  .testimonial-role{font-size:12px;margin-top:4px}
  
  /* Product Page - Mobile */
  .product-page{grid-template-columns:1fr;gap:32px}
  .product-hero{border-radius:16px;max-height:400px;overflow:hidden;box-shadow:0 12px 40px rgba(220,20,20,0.2);transition:transform 0.3s}
  .product-hero:hover{transform:scale(1.02)}
  .product-page h2{font-size:26px;margin-top:8px;margin-bottom:16px}
  .product-page p{font-size:15px;line-height:1.7}
  .product-page .btn{width:100%;margin-bottom:12px}
  
  /* Forms - Mobile */
  .form{padding:24px;border-radius:16px;background:var(--card);border:1px solid var(--border);box-shadow:0 8px 24px rgba(0,0,0,0.04)}
  .form input,.form textarea,.form select{padding:16px 18px;font-size:16px;margin-bottom:16px;border-radius:12px;min-height:52px;transition:all 0.3s;border:2px solid var(--border)}
  .form input:focus,.form textarea:focus,.form select:focus{border-color:var(--accent);box-shadow:0 0 0 4px rgba(220,20,20,0.1);outline:none}
  .form input::placeholder,.form textarea::placeholder{font-size:15px;color:var(--muted)}
  
  /* Reserve Page - Mobile */
  .reserve-form-container{width:100%;max-width:100%}
  
  /* Contact Page - Mobile */
  .contact-form-container{width:100%;max-width:100%}
  
  /* Account Page - Mobile */
  .account-grid-mobile{grid-template-columns:1fr;gap:24px}
  .admin-stats-mobile{grid-template-columns:1fr;gap:16px}
  .admin-stats-mobile > div{padding:20px;border-radius:14px}
  
  /* Cart Page - Mobile - Fixed Layout */
  .cart-page-grid{display:flex!important;flex-direction:column!important;gap:24px}
  .cart-page-grid > div{width:100%!important;max-width:100%!important}
  .cart-summary-mobile{position:relative!important;margin-top:16px}
  
  /* Cart Items - Mobile */
  .cart-item-mobile{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:16px;display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;transition:all 0.3s}
  .cart-item-mobile:hover{border-color:rgba(220,20,20,0.3);box-shadow:0 4px 16px rgba(220,20,20,0.1)}
  .cart-item-mobile .btn{min-width:40px;min-height:40px;padding:0;font-size:18px}
  
  /* Theme Toggle - Mobile */
  /* Modal - Mobile */
  .modal{padding:24px;width:calc(100% - 40px);max-width:400px;border-radius:20px}
  .modal h2{font-size:24px;margin-bottom:16px}
  .modal p{font-size:15px;line-height:1.6}
  .modal-actions{flex-direction:column;gap:12px}
  .modal-actions .btn{width:100%;min-height:48px}
  
  /* Banner - Mobile */
  .banner{padding:24px 20px;border-radius:16px;margin-bottom:32px}
  .footer-banner{min-height:240px;border-radius:12px;margin:0} /* Mobile optimization */
  .banner h3{font-size:22px;margin-bottom:8px}
  .banner p{font-size:15px}
  
  /* Admin - Mobile */
  /* Admin - Mobile */
  .admin{grid-template-columns:1fr;gap:24px}
  
  /* Account Page - Mobile */
  .account-grid{grid-template-columns:1fr;gap:32px}
  
  /* Locations - Mobile - Horizontal Scroll with Large Cards */
  .locations-scroll-container{display:flex;overflow-x:auto;gap:16px;padding:16px 0;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;-ms-overflow-style:none}
  .locations-scroll-container::-webkit-scrollbar{display:none}
  .locations-scroll-container .location-card{flex:0 0 280px;scroll-snap-align:start;background:var(--card);border:2px solid rgba(220,20,20,0.2);border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(220,20,20,0.12)}
  .locations-scroll-container iframe{height:140px;width:100%;border:none}
  .locations-scroll-container .location-info{padding:16px}
  .locations-scroll-container h3{color:var(--accent);font-size:18px;font-weight:800;margin-bottom:6px;margin-top:0}
  .locations-scroll-container p{color:var(--muted);font-size:13px;margin-bottom:10px}
  .locations-scroll-container .location-phone{font-size:14px}
  
  /* Testimonials - Mobile - One Row Horizontal Scroll */
  .testimonials-desktop{display:none!important}
  .testimonials-mobile{display:block!important}
  .testimonials-scroll{display:flex;overflow-x:auto;gap:16px;padding:16px 0;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;scrollbar-width:none;-ms-overflow-style:none}
  .testimonials-scroll::-webkit-scrollbar{display:none}
  .testimonial-card{flex:0 0 280px;scroll-snap-align:start;background:linear-gradient(135deg,rgba(220,20,20,0.15),rgba(230,57,70,0.1));padding:20px 16px;border-radius:14px;border:2px solid rgba(220,20,20,0.2);box-shadow:0 6px 20px rgba(220,20,20,0.12);cursor:grab}
  .testimonial-card:active{cursor:grabbing}
  .testimonial-stars{color:var(--accent);font-size:14px;margin-bottom:12px}
  .testimonial-text{color:var(--text);font-size:14px;line-height:1.55}
  .testimonial-author{font-weight:700;color:var(--accent);font-size:13px}
  .testimonial-role{color:var(--muted);font-size:11px;margin-top:2px}
  
  /* Footer - Mobile */
  .footer{padding:40px 20px 30px}
  .footer-content{grid-template-columns:1fr;gap:32px}
  .footer-section{width:100%;max-width:100%}
  .footer-section h4{font-size:14px;margin-bottom:16px}
  .footer-section p{font-size:13px;line-height:1.7}
  .footer-links{gap:10px}
  .footer-links a{font-size:13px}
  .footer-bottom{margin-top:32px;padding-top:24px;font-size:12px}
  .social-links{margin-top:16px}
  .social-links a{width:40px;height:40px}
}

@media (max-width:480px){
  .hero .left h1{font-size:36px}
  .hero .left p{font-size:15px}
  .section-title h2{font-size:24px}
  .container{padding:24px 12px}
  .card h3{font-size:14px}
  .card-desc{font-size:12px}
  .price{font-size:18px}
  .btn{font-size:13px;padding:10px 14px;min-height:40px}
  .cart-button{right:12px;bottom:12px;min-width:52px;min-height:52px;padding:12px}
  .cart-panel{right:12px;bottom:76px;width:calc(100% - 24px);padding:16px}
  .thumb{height:120px}
  /* Locations - Smaller cards on tiny screens */
  .locations-scroll-container .location-card{flex:0 0 260px}
  .locations-scroll-container iframe{height:120px}
  .locations-scroll-container .location-info{padding:14px}
  .locations-scroll-container h3{font-size:16px}
  .locations-scroll-container p{font-size:12px}
  .locations-scroll-container .location-phone{font-size:13px}
  /* Testimonials - Smaller on tiny screens */
  .testimonials-scroll .testimonial-card{flex:0 0 260px;padding:16px 14px}
  .testimonial-text{font-size:13px}
  .testimonial-author{font-size:12px}
  .product-page h2{font-size:22px}
  .form{padding:16px}
  .modal{padding:16px;width:calc(100% - 24px)}
  .menu-page-container .search-container-mobile > div{padding:10px 12px}
  .category-filters-mobile button{padding:8px 12px;font-size:12px}
}
`;



if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = INJECT_CSS; document.head.appendChild(style);
}

// ---------- Sample dataset (expanded) ----------
const SAMPLE_MENU = [
  // POULETS (Whole grilled chickens)
  { id: 101, title: 'Poulet Fermier Rôti', cat: 'poulets', desc: 'Poulet fermier entier aux herbes de Provence et citron frais', price: 280, img: '/assets/menu/486505443_653224453981742_2717349209824111003_n.jpg' },
  { id: 102, title: 'Poulet Garni', cat: 'poulets', desc: 'Poulet rôti servir avec légumes grillés et sauce maison', price: 320, img: '/assets/menu/500131425_699838215987032_4381003076473150448_n.jpg' },
  { id: 103, title: 'Demi Poulet Premium', cat: 'poulets', desc: 'Demi poulet rôti au feu de bois avec frites maison', price: 180, img: '/assets/menu/502520394_701970282440492_185943894896886123_n.jpg' },

  // COQUELETS (Baby chickens)
  { id: 201, title: 'Coquelet Rôti', cat: 'coquelets', desc: 'Jeune poulet fermier rôti aux épices', price: 240, img: '/assets/menu/524260736_743742804929906_7168297407142944157_n.jpg' },
  { id: 202, title: 'Coquelet Double', cat: 'coquelets', desc: 'Deux coquelets rôtis à la braise avec accompagnements', price: 400, img: '/assets/menu/525311389_746771377960382_79534211007598000_n.jpg' },

  // MÉCHOUIS (Whole roasted animals)
  { id: 301, title: 'Méchoui Agneau', cat: 'mechouis', desc: 'Agneau entier rôti lentement au feu de bois, saveur authentique', price: 480, img: '/assets/menu/525682344_745859348051585_7909368640683066328_n.jpg' },
  { id: 302, title: 'Méchoui Chèvre', cat: 'mechouis', desc: 'Chèvre jeune rôtie avec sauce béarnaise', price: 420, img: '/assets/menu/525811360_746756687961851_6361567346188804258_n.jpg' },
  { id: 303, title: 'Méchoui Mixte', cat: 'mechouis', desc: 'Sélection d\'agneau et chèvre pour partager', price: 620, img: '/assets/menu/540225905_772010765436443_1447915217376967714_n.jpg' },

  // GRILLADES (Mixed grills)
  { id: 401, title: 'Assortiment Grillade', cat: 'grillades', desc: 'Sélection de viandes rôties au feu de bois', price: 550, img: '/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg' },
  { id: 402, title: 'Côtes d\'Agneau Rôties', cat: 'grillades', desc: 'Côtes d\'agneau grillées au feu de bois avec herbes fraîches', price: 380, img: '/assets/menu/547982097_782451081059078_3851315465183214248_n.jpg' },
  { id: 403, title: 'Kébab Maison', cat: 'grillades', desc: 'Brochette de viande mariée et grillée à la perfection', price: 220, img: '/assets/menu/548647713_783994197571433_3016064773641344128_n.jpg' },

  // SALADES
  { id: 501, title: 'Salade Coq Magic', cat: 'salades', desc: 'Salade verte, légumes frais, fromage et vinaigrette maison', price: 120, img: '/assets/menu/552212289_789826993654820_6268778218265962509_n.jpg' },
  { id: 502, title: 'Salade Méditerranéenne', cat: 'salades', desc: 'Tomates, concombre, olives, feta et huile d\'olive', price: 140, img: '/assets/menu/554646692_791436556827197_8710864013122178493_n.jpg' },
  { id: 503, title: 'Salade de Jeunes Pousses', cat: 'salades', desc: 'Roquette, épinards, noisettes et sauce balsamique', price: 130, img: '/assets/menu/557124617_794785546492298_2307654867107258961_n.jpg' },

  // BOISSONS (Drinks)
  { id: 601, title: 'Jus Orange Frais', cat: 'boissons', desc: 'Jus pressé à froid', price: 45, img: '/assets/menu/570003544_816337147670471_1810991576075244509_n.jpg' },
  { id: 602, title: 'Jus Citron Menthe', cat: 'boissons', desc: 'Boisson rafraîchissante traditionnelle', price: 50, img: '/assets/menu/571111861_817153550922164_5336922176833118175_n.jpg' },
  { id: 603, title: 'Café Marocain', cat: 'boissons', desc: 'Café corsé avec épices et menthe', price: 30, img: '/assets/menu/571597850_815331741104345_3574222768965869709_n.jpg' },
  { id: 604, title: 'Thé à la Menthe', cat: 'boissons', desc: 'Thé traditionnel servir chaud', price: 35, img: '/assets/menu/583335324_836284245675761_9116676398525065519_n.jpg' },
  { id: 605, title: 'Verre de Vin Rouge', cat: 'boissons', desc: 'Sélection du sommelier', price: 65, img: '/assets/menu/584282387_836290955675090_5945154656933095939_n.jpg' },

  // JUS (Fresh juices)
  { id: 701, title: 'Jus Pomme Carotte', cat: 'jus', desc: 'Mélange frais de fruits et légumes', price: 55, img: '/assets/menu/585483976_837489878888531_2547911776037091173_n.jpg' },
  { id: 702, title: 'Jus Ananas Frais', cat: 'jus', desc: 'Ananas frais pressé', price: 60, img: '/assets/menu/589911925_843760518261467_8595966983092875529_n.jpg' },
  { id: 703, title: 'Jus Détox', cat: 'jus', desc: 'Betterave, pomme, gingembre', price: 70, img: '/assets/menu/593295601_845839651386887_5604860664402313022_n.jpg' }
];

// ---------- Logo (SVG) - Unused but kept for reference ----------
// Logo component removed - using text-based branding instead

// ---------- SVG Icons ----------
function IconSearch() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg>
}

function IconFilter() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
}

function IconEmail() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
}

function IconPhone() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
}

// IconLocation removed - not currently used in the UI

function IconFacebook() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
}

function IconInstagram() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" /></svg>
}

// IconTwitter and IconLinkedIn removed - not currently used in the UI

function IconCart() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
}

// ---------- Additional Icons for Professional Look ----------
function IconFire() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-2.335-3-3-3a5.5 5.5 0 0 1 5.5-5.5C17.765 0.5 22 4.735 22 9.965 22 17.707 15.965 24 8.5 24 8 24 4 21 4 15.5c0-4.5 3-7 3-7 0 1.5.5 3.5 1.5 6z"></path></svg>
}


function IconCartLarge() {
  return <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
}

function IconPlate() {
  return <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M22 12A10 10 0 1 1 12 2a10 10 0 0 1 10 10Z" /><path d="M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z" /></svg>
}

function IconCheck() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
}

function IconClose() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
}

// ---------- Modal System ----------
function Modal({ isOpen, title, message, onClose, actions }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          {actions && actions.map((action, idx) => (
            <button key={idx} className={action.type === 'primary' ? 'btn primary' : 'btn'} onClick={action.onClick}>
              {action.label}
            </button>
          ))}
          {(!actions || actions.length === 0) && (
            <button className="btn primary" onClick={onClose}>Close</button>
          )}
        </div>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <>
      <div className="container" style={{ paddingBottom: 0 }}>
        <div className="footer-banner">
          <video style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1, filter: 'blur(3px)' }} autoPlay muted loop playsInline preload="auto" poster="/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg">
            <source src="/assets/videos/AQO7Vjy0kaFcaQxG5tCiBoW2lfOVWgqo2_FJ_wya_6dypjigQotj5eD7ECZBHVGdLhrEfwKMmZDPfzlUzRkvg-ARhRlKvDsdslOf6UY.mp4" type="video/mp4" />
          </video>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(135deg,rgba(10,10,10,0.4),rgba(15,15,15,0.7))', zIndex: 2 }} />
          <div style={{ position: 'relative', zIndex: 3, textAlign: 'center', color: 'var(--text)', padding: '20px' }}>
            <h3 style={{ fontSize: '42px', fontWeight: 900, marginBottom: 16, fontFamily: "'Playfair Display', serif" }}>Découvrez Notre Art Culinaire</h3>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', marginBottom: 32, maxWidth: '600px', marginInline: 'auto' }}>Grillades authentiques au feu de bois, préparées avec passion pour une expérience inoubliable.</p>
            <Link to="/menu" onClick={() => window.scrollTo(0, 0)} className="btn primary">Voir le Menu Complet</Link>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Coq Magic</h4>
            <p>Découvrez l'excellence culinaire où la tradition rencontre l'innovation. Expérience gastronomique authentique au feu de bois.</p>
            <div className="social-links">
              <a href="https://facebook.com/coqmagicrestaurant" target="_blank" rel="noopener noreferrer" title="Facebook">
                <IconFacebook />
              </a>
              <a href="https://www.instagram.com/coqmagic/" target="_blank" rel="noopener noreferrer" title="Instagram">
                <IconInstagram />
              </a>
              <a href="mailto:restocoq.nk@gmail.com" title="Email">
                <IconEmail />
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Liens Rapides</h4>
            <div className="footer-links">
              <Link to="/menu" onClick={() => window.scrollTo(0, 0)}>Menu Complet</Link>
              <Link to="/reserve" onClick={() => window.scrollTo(0, 0)}>Faire une Réservation</Link>
              <Link to="/contact" onClick={() => window.scrollTo(0, 0)}>Nous Contacter</Link>
              <Link to="/account" onClick={() => window.scrollTo(0, 0)}>Compte Client</Link>
              <Link to="/admin" onClick={() => window.scrollTo(0, 0)}>Accès Staff</Link>
            </div>
          </div>

          <div className="footer-section">
            <h4>Horaires</h4>
            <p><strong>Lundi - Jeudi</strong><br />10:00 - 23:00</p>
            <p><strong>Vendredi - Samedi</strong><br />10:00 - 00:00</p>
            <p><strong>Dimanche</strong><br />10:00 - 22:00</p>
          </div>

          <div className="footer-section">
            <h4>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { loc: 'Hassan', tel: '05 37 20 65 96' },
                { loc: 'Agdal', tel: '05 37 77 77 78' },
                { loc: 'Hay Riad', tel: '05 37 56 39 06' },
                { loc: 'Salé', tel: '05 37 80 11 00' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>
                  <span style={{ color: 'var(--muted)', fontSize: '13px' }}>{item.loc}</span>
                  <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: '13px' }}>{item.tel}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <IconEmail style={{ color: 'var(--accent)' }} />
                <span style={{ color: 'var(--muted)', fontSize: '13px' }}>restocoq.nk@gmail.com</span>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} Coq Magic. Tous droits réservés. Designed for excellence.
        </div>
      </footer>
    </>
  )
}

// ---------- App components ----------
function Header({ cartCount, user, profile, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
  };

  const openMobileMenu = () => {
    setMobileMenuOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const handleLinkClick = () => {
    closeMobileMenu();
    window.scrollTo(0, 0);
  };

  const handleLogoutClick = () => {
    closeMobileMenu();
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    if (onLogout) {
      await onLogout();
    }
    navigate('/');
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <>
      <header className="header">
        <div className="nav">
          <Link to="/" className="brand" onClick={handleLinkClick}>
            {/* <Logo /> removed for cleaner look */}
            <div style={{ textDecoration: 'none', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span style={{ color: 'var(--text)', fontWeight: 900, letterSpacing: '-0.3px' }}>Coq</span>
              <span style={{ color: 'var(--accent)', fontWeight: 900, letterSpacing: '-0.3px' }}>Magic</span>
            </div>
          </Link>
          <nav className="nav-links">
            <Link to="/" onClick={handleLinkClick}>Accueil</Link>
            <Link to="/menu" onClick={handleLinkClick}>Menu</Link>
            <Link to="/reserve" onClick={handleLinkClick}>Réserver</Link>
            <Link to="/contact" onClick={handleLinkClick}>Contact</Link>
            {user ? (
              <Link to="/account" onClick={handleLinkClick}>Mon Compte</Link>
            ) : (
              <Link to="/login" onClick={handleLinkClick}>Connexion</Link>
            )}
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* User auth button for desktop */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-only">
                {profile?.role && ['admin', 'manager', 'equipier'].includes(profile.role) && (
                  <Link to="/admin" className="btn" style={{ padding: '8px 12px', fontSize: 12 }} onClick={handleLinkClick}>
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogoutClick}
                  className="btn"
                  style={{ padding: '8px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Déconnexion
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn primary desktop-only" style={{ padding: '10px 16px', fontSize: 13, textDecoration: 'none' }} onClick={handleLinkClick}>
                Connexion
              </Link>
            )}
            <Link to="/cart" className="cart-nav-btn" style={{ position: 'relative' }} onClick={handleLinkClick}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'block' }}>
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: '-10px', right: '-8px', background: 'var(--accent)', color: '#ffffff', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '11px', boxShadow: '0 3px 10px rgba(220,20,20,0.4)', border: '2px solid var(--bg)', animation: 'pulse 2s infinite' }}>
                  {cartCount}
                </span>
              )}
            </Link>
            <button className="mobile-menu-toggle" onClick={openMobileMenu} aria-label="Open menu">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`} onClick={(e) => {
          if (e.target === e.currentTarget) {
            closeMobileMenu();
          }
        }}>
          <button className="mobile-menu-close" onClick={closeMobileMenu} aria-label="Close menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          <div className="mobile-menu-links" onClick={(e) => e.stopPropagation()}>
            <Link to="/" onClick={handleLinkClick}>Accueil</Link>
            <Link to="/menu" onClick={handleLinkClick}>Menu</Link>
            <Link to="/reserve" onClick={handleLinkClick}>Réserver</Link>
            <Link to="/contact" onClick={handleLinkClick}>Contact</Link>
            {user ? (
              <>
                <Link to="/account" onClick={handleLinkClick}>Mon Compte</Link>
                {profile?.role && ['admin', 'manager', 'equipier'].includes(profile.role) && (
                  <Link to="/admin" onClick={handleLinkClick}>Dashboard</Link>
                )}
                <button onClick={handleLogoutClick} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 18, fontWeight: 600, cursor: 'pointer', padding: '12px 0', textAlign: 'left' }}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link to="/login" onClick={handleLinkClick}>Connexion</Link>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: 20,
          backdropFilter: 'blur(4px)'
        }} onClick={cancelLogout}>
          <div style={{
            background: 'var(--card)',
            borderRadius: 16,
            padding: '32px 28px',
            maxWidth: 360,
            width: '100%',
            textAlign: 'center',
            border: '1px solid var(--border)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              width: 56,
              height: 56,
              background: 'rgba(239,68,68,0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              border: '2px solid rgba(239,68,68,0.2)'
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </div>
            <h3 style={{ color: 'var(--text)', margin: '0 0 12px', fontSize: 20, fontWeight: 700 }}>
              Se déconnecter?
            </h3>
            <p style={{ color: 'var(--muted)', margin: '0 0 24px', fontSize: 14, lineHeight: 1.5 }}>
              Vous allez être déconnecté de votre compte Coq Magic.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                onClick={confirmLogout}
                className="btn"
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  fontSize: 15,
                  fontWeight: 600,
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8
                }}
              >
                Déconnexion
              </button>
              <button
                onClick={cancelLogout}
                className="btn"
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  fontSize: 15,
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  color: 'var(--muted)'
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function Hero() {
  // Video background for hero section
  const heroVideo = '/assets/videos/AQONWYGfRoaiRLKFjqXZ3H_4OKruJqjPY1Tx0qK2_YTrXxb-TByzb-6QpCTV6d3hUG_eb0iSYdTZ2zs9-If0JURmirCoM8Vlt6vfd7s.mp4';
  return (
    <section className="hero" style={{ position: 'relative' }}>
      <video style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', filter: 'blur(3px)' }} autoPlay muted loop playsInline preload="auto" poster="/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg">
        <source src={heroVideo} type="video/mp4" />
      </video>
      <div className="hero-overlay" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 40%, rgba(0,0,0,0.4) 60%, transparent 100%)' }} />
      <div className="hero-inner">
        <div className="left content">
          <small style={{ color: 'var(--accent)', fontWeight: 900, fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 8, marginBottom: '16px', fontFamily: "'Unbounded',sans-serif" }}><IconFire /> Grillades au Feu de Bois</small>
          <h1 className="hero-title"><span>Coq</span> <span style={{ color: 'var(--accent)' }}>Magic</span></h1>
          <p className="hero-desc">Restaurant spécialisé dans les grillades au feu de bois. Poulets, Coquelets, Méchouis rôtis lentement pour une saveur incomparable. Une expérience culinaire authentique qui ravit vos papilles.</p>
          <div className="hero-buttons" style={{ marginTop: 28, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <Link to="/reserve" onClick={() => window.scrollTo(0, 0)} className="btn primary">Réserver une Table</Link>
            <Link to="/menu" onClick={() => window.scrollTo(0, 0)} className="btn">Voir le Menu</Link>
          </div>

          {/* Free Livraison Badge */}
          <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: 'linear-gradient(135deg,rgba(220,20,20,0.15),rgba(220,20,20,0.08))', borderRadius: '12px', border: '2px solid rgba(220,20,20,0.3)', width: 'fit-content' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent)' }}>Livraison GRATUITE</div>
          </div>
        </div>
        <aside className="hero-card" style={{ background: 'linear-gradient(135deg,rgba(26,26,26,0.95),rgba(31,31,31,0.9))', backdropFilter: 'blur(10px)', border: '2px solid rgba(220,20,20,0.3)', boxShadow: '0 20px 60px rgba(220,20,20,0.15)' }}>
          <h4 style={{ color: 'var(--accent)' }}>Nos Spécialités</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
            <div style={{ paddingBottom: '16px', borderBottom: '1px solid rgba(220,20,20,0.2)' }}>
              <div style={{ color: 'var(--accent)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px', fontWeight: 900 }}>Poulets Rôtis</div>
              <strong style={{ color: 'var(--text)', fontSize: '16px', fontWeight: 800 }}>Entiers ou demis</strong>
            </div>
            <div style={{ paddingBottom: '16px', borderBottom: '1px solid rgba(220,20,20,0.2)' }}>
              <div style={{ color: 'var(--accent)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px', fontWeight: 900 }}>Coquelets</div>
              <strong style={{ color: 'var(--text)', fontSize: '16px', fontWeight: 800 }}>Jeunes poulets fermiers</strong>
            </div>
            <div>
              <div style={{ color: 'var(--accent)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px', fontWeight: 900 }}>Méchouis</div>
              <strong style={{ color: 'var(--text)', fontSize: '16px', fontWeight: 800 }}>Agneau, chèvre</strong>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg,rgba(220,20,20,0.35),rgba(230,57,70,0.25))', padding: '20px 24px', borderRadius: '12px', textAlign: 'center', border: '2px solid var(--accent)', marginTop: 24, boxShadow: '0 8px 25px rgba(220,20,20,0.25)', backdropFilter: 'blur(10px)' }}>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px', fontWeight: 900 }}>Ouvert Aujourd\'hui</div>
            <div style={{ fontWeight: 900, color: '#ffffff', fontSize: '24px', textShadow: '0 2px 10px rgba(220,20,20,0.5)' }}>10:00 - 23:00</div>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Home() {
  return (
    <main style={{ flex: 1 }}>
      <Hero />

      {/* Chef Recommendations */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2><span>Les</span> <span style={{ color: 'var(--accent)' }}>Recommandations</span></h2>
            <div className="section-subtitle">Nos plats signature rôtis au feu de bois</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/menu" className="btn">Voir le Menu Complet →</Link>
          </div>
        </div>
        <MenuPreview />
      </section>

      {/* Testimonials with 2-Row Carousel */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2><span>Avis de</span> <span style={{ color: 'var(--accent)' }}>Nos Clients</span></h2>
            <div className="section-subtitle">Expériences inoubliables chez Coq Magic</div>
          </div>
        </div>

        {/* Desktop Version - Animated 2-Row Carousel */}
        <div className="testimonials-desktop" style={{ marginTop: 48 }}>
          {[{ dir: 'Left' }, { dir: 'Right' }].map((r, rowIdx) => {
            const reviews = rowIdx === 0 ? [
              { author: 'Fatima Al-Omrani', role: 'Rabat', text: '"Les grillades au feu de bois sont exceptionnelles. Le poulet rôti est succulent et savoureux!"' },
              { author: 'Mohammed Al-Kharazi', role: 'Salé', text: '"Cuisson traditionnelle au feu de bois incomparable. Un véritable joyau culinaire marocain."' },
              { author: 'Amina & Hassan', role: 'Rabat', text: '"Méchoui délicieux pour notre mariage. Merci beaucoup Coq Magic pour cette expérience!"' },
              { author: 'Yousuf Al-Bahri', role: 'Hay Riad', text: '"Tradition marocaine et excellence culinaire. À recommander absolument à tous!"' },
              { author: 'Zahra Bennani', role: 'Agdal', text: '"Ambiance chaleureuse, service attentif, et cuisine incomparable. Je reviendrai!"' },
              { author: 'Karim El-Idrissi', role: 'Salé', text: '"La spécialité du méchoui est absolument délicieuse. Meilleur de la région!"' }
            ] : [
              { author: 'Leila Mansouri', role: 'Rabat', text: '"Personnel très professionnel et les plats sont savoureux! Expérience gastronomique."' },
              { author: 'Hassan Benjelloun', role: 'Rabat', text: '"Service impeccable, grillades cuites à la perfection. Bravo à toute l\'équipe!"' },
              { author: 'Nadia El-Bachir', role: 'Salé', text: '"Portions généreuses et le prix est très juste. Je reviendrai certainement!"' },
              { author: 'Rachid Ben Ali', role: 'Hay Riad', text: '"Meilleure adresse pour les grillades au feu de bois. Je recommande vivement!"' },
              { author: 'Souad Lahlou', role: 'Agdal', text: '"Atmosphère conviviale et nourriture délicieuse. Parfait pour toute la famille!"' },
              { author: 'Mohamed Tahir', role: 'Rabat', text: '"Qualité exceptionnelle. Les grillades sont toujours fraîches et savoureuses!"' }
            ];
            const allReviews = [...reviews, ...reviews, ...reviews, ...reviews];
            return (
              <div key={rowIdx} className="testimonial-row" style={{ position: 'relative', overflow: 'hidden', marginBottom: 24, height: '200px' }}>
                <div className="testimonial-scroll" style={{ display: 'flex', animation: `carouselScroll${r.dir} 120s linear infinite`, gap: 24, width: 'fit-content' }}>
                  {allReviews.map((t, i) => (
                    <div key={i} className="testimonial-card" style={{ flex: '0 0 380px', padding: '24px 20px', borderRadius: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div className="testimonial-stars" style={{ color: 'var(--accent)', fontSize: '14px', marginBottom: 12 }}>★★★★★</div>
                        <div className="testimonial-text" style={{ fontSize: '14px', lineHeight: 1.6 }}>{t.text}</div>
                      </div>
                      <div style={{ borderTop: '1px solid rgba(220,20,20,0.2)', paddingTop: 12, marginTop: 14 }}>
                        <div className="testimonial-author" style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '13px' }}>{t.author}</div>
                        <div className="testimonial-role" style={{ color: 'var(--muted)', fontSize: '11px', marginTop: 2 }}>{t.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Version - Horizontal Scroll */}
        <div className="testimonials-mobile">
          <div className="testimonials-scroll" style={{ marginTop: 32, display: 'flex', overflowX: 'auto', gap: 16, padding: '16px 0', WebkitOverflowScrolling: 'touch', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {[
              { author: 'Fatima Al-Omrani', role: 'Rabat', text: '"Les grillades au feu de bois sont exceptionnelles!"' },
              { author: 'Mohammed Al-Kharazi', role: 'Salé', text: '"Cuisson au feu de bois incomparable!"' },
              { author: 'Amina & Hassan', role: 'Rabat', text: '"Méchoui délicieux pour notre mariage!"' },
              { author: 'Yousuf Al-Bahri', role: 'Hay Riad', text: '"Tradition et excellence culinaire!"' },
              { author: 'Zahra Bennani', role: 'Agdal', text: '"Ambiance chaleureuse, cuisine incomparable."' },
              { author: 'Karim El-Idrissi', role: 'Salé', text: '"Meilleur méchoui de la région!"' },
              { author: 'Leila Mansouri', role: 'Rabat', text: '"Personnel professionnel, plats savoureux."' },
              { author: 'Hassan Benjelloun', role: 'Rabat', text: '"Grillades cuites à la perfection!"' },
              { author: 'Nadia El-Bachir', role: 'Salé', text: '"Portions généreuses, prix juste."' },
              { author: 'Rachid Ben Ali', role: 'Hay Riad', text: '"Je recommande vivement!"' },
              { author: 'Souad Lahlou', role: 'Agdal', text: '"Nourriture délicieuse!"' },
              { author: 'Mohamed Tahir', role: 'Rabat', text: '"Qualité exceptionnelle!"' },
              { author: 'Lina Darif', role: 'Salé', text: '"Parfait pour les occasions spéciales."' },
              { author: 'Abdelkrim Saidi', role: 'Hay Riad', text: '"Meilleures grillades que j\'ai mangées!"' },
              { author: 'Samira Medel', role: 'Agdal', text: '"Je viens chaque semaine en famille!"' },
              { author: 'Khadija Benali', role: 'Rabat', text: '"Le méchoui fond dans la bouche!"' },
              { author: 'Ahmed Fassi', role: 'Agdal', text: '"Service rapide sans compromis!"' },
              { author: 'Meriem Tazi', role: 'Salé', text: '"Ambiance familiale et accueillante."' },
              { author: 'Sara Bennani', role: 'Rabat', text: '"Excellent rapport qualité-prix!"' },
              { author: 'Amine Kadiri', role: 'Hay Riad', text: '"Cuisine authentique. 5 étoiles!"' }
            ].map((t, i) => (
              <div key={i} className="testimonial-card" style={{ flex: '0 0 280px', scrollSnapAlign: 'start', padding: '20px 16px', borderRadius: '14px' }}>
                <div className="testimonial-stars" style={{ color: 'var(--accent)', fontSize: '14px', marginBottom: 10 }}>★★★★★</div>
                <div className="testimonial-text" style={{ fontSize: '14px', lineHeight: 1.5, minHeight: '50px' }}>{t.text}</div>
                <div style={{ borderTop: '1px solid rgba(220,20,20,0.2)', paddingTop: 10, marginTop: 12 }}>
                  <div className="testimonial-author" style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '12px' }}>{t.author}</div>
                  <div className="testimonial-role" style={{ color: 'var(--muted)', fontSize: '11px', marginTop: 2 }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 12, color: 'var(--muted)', fontSize: '13px' }}>
            ← Faites glisser pour voir plus d'avis →
          </div>
        </div>
      </section>

      {/* Locations - Horizontal Scroll */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2><span>Nos</span> <span style={{ color: 'var(--accent)' }}>Localisations</span></h2>
            <div className="section-subtitle">Faites glisser pour découvrir nos adresses</div>
          </div>
        </div>
        <div className="locations-scroll-container" style={{ display: 'flex', overflowX: 'auto', gap: 20, padding: '16px 0', WebkitOverflowScrolling: 'touch', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', msOverflowStyle: 'none', marginTop: 32 }}>
          {[{ name: 'Hassan', addr: 'Rabat', phone: '0537206596', query: 'Coq Magic Hassan Rabat Morocco', id: 'hassan' },
          { name: 'Agdal', addr: 'Rabat', phone: '0537777778', query: 'Coq Magic Agdal Rabat Morocco', id: 'agdal' },
          { name: 'Hay Riad', addr: 'Rabat', phone: '0537563906', query: 'Coq Magic Hay Riad Rabat Morocco', id: 'hayriad' },
          { name: 'Salé', addr: 'Hay Salam', phone: '0537801100', query: 'Coq Magic Hay Salam Sale Morocco', id: 'sale' }
          ].map(loc => (
            <div key={loc.id} className="location-card" style={{ flex: '0 0 300px', scrollSnapAlign: 'start', background: 'var(--card)', border: '2px solid rgba(220,20,20,0.2)', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(220,20,20,0.12)' }}>
              <iframe width="100%" height="160" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0" src={`https://maps.google.com/maps?q=${encodeURIComponent(loc.query)}&hl=fr&z=16&output=embed`} style={{ border: 'none' }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`Map of ${loc.name}`}></iframe>
              <div className="location-info" style={{ padding: '18px' }}>
                <h3 style={{ color: 'var(--accent)', fontSize: '20px', fontWeight: 900, marginBottom: 6, marginTop: 0 }}>{loc.name}</h3>
                <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: 12, lineHeight: 1.4 }}>{loc.addr}</p>
                <a href={`tel:${loc.phone}`} className="location-phone" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)', fontSize: '15px', fontWeight: 700, textDecoration: 'none' }}>
                  <IconPhone />
                  <span>{loc.phone.replace(/(\d{4})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3-$4')}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 12, color: 'var(--muted)', fontSize: '13px' }}>
          ← Faites glisser pour voir les autres adresses →
        </div>
      </section>
    </main>
  )
}

function MenuPreview() {
  // Show sample data immediately for instant loading, then update with DB data
  const [items, setItems] = useState(() => SAMPLE_MENU.slice(0, 6));

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        // Import dynamically to avoid circular dependency
        const { getMenuItems } = await import('./supabaseClient');
        const result = await getMenuItems();
        if (result.success && result.items.length > 0) {
          // Filter featured items, or take first 6 if none are featured
          const featured = result.items.filter(i => i.is_featured);
          if (featured.length > 0) {
            setItems(featured.slice(0, 6).map(dbItem => ({
              id: dbItem.id,
              title: dbItem.title,
              desc: dbItem.description || '',
              price: dbItem.price,
              img: dbItem.image_url || '/assets/menu/default.jpg',
              cat: dbItem.category
            })));
          } else if (result.items.length > 0) {
            // No featured items, show first 6 from database
            setItems(result.items.slice(0, 6).map(dbItem => ({
              id: dbItem.id,
              title: dbItem.title,
              desc: dbItem.description || '',
              price: dbItem.price,
              img: dbItem.image_url || '/assets/menu/default.jpg',
              cat: dbItem.category
            })));
          }
        }
        // If DB is empty or fails, we're already showing SAMPLE_MENU
      } catch (err) {
        console.error('Error loading featured menu:', err);
        // Already showing sample data, no action needed
      }
    };
    loadFeatured();
  }, []);

  return (
    <div className="menu-grid" style={{ marginTop: 18 }}>
      {items.map(it => <ProductCard key={it.id} item={it} />)}
    </div>
  )
}

function ProductCard({ item }) {
  const navigate = useNavigate();
  return (
    <div className="card" style={{ cursor: 'pointer' }}>
      <div className="thumb" onClick={() => navigate('/product/' + item.id)} style={{ cursor: 'pointer' }}>
        <img src={item.img} alt={item.title} loading="lazy" />
      </div>
      <h3 onClick={() => navigate('/product/' + item.id)} style={{ cursor: 'pointer' }}>{item.title}</h3>
      <div className="card-desc">{item.desc}</div>
      <div className="price">{item.price} DH</div>
      <div className="actions">
        <button className="btn" onClick={() => navigate('/product/' + item.id)} style={{ flex: 1 }}>Détails</button>
        <AddToCartButton item={item} small />
      </div>
    </div>
  )
}

function AddToCartButton({ item, small }) {
  const { addToCart } = useOrder();
  const [isAdding, setIsAdding] = useState(false);

  const add = (e) => {
    if (e) e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    addToCart({ ...item, qty: 1 });
    setTimeout(() => setIsAdding(false), 1500);
  }

  return (
    <button className={small ? 'btn' : 'btn primary'} onClick={add} disabled={isAdding} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isAdding ? 0.6 : 1 }}>
      <IconCart />
      {isAdding ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><IconCheck /> Ajouté</span> : (small ? '+' : <><IconCart /> Ajouter au Panier</>)}
    </button>
  )
}

function MenuPage() {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  // Show sample data immediately for instant loading
  const [items, setItems] = useState(() => SAMPLE_MENU);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const { getMenuItems } = await import('./supabaseClient');
        const result = await getMenuItems();
        console.log("MenuPage: Fetched items from DB:", result);
        if (result.success && result.items.length > 0) {
          setItems(result.items.map(dbItem => ({
            id: dbItem.id,
            title: dbItem.title,
            desc: dbItem.description || '',
            price: dbItem.price,
            img: dbItem.image_url || '/assets/menu/default.jpg',
            cat: dbItem.category,
            is_featured: dbItem.is_featured
          })));
        }
        // If DB is empty, we're already showing SAMPLE_MENU
      } catch (err) {
        console.error('Error loading menu:', err);
        // Already showing sample data
      }
    };
    loadMenu();
  }, []);

  const filteredItems = useMemo(() => items.filter(i => {
    // Normalize categories: handle singular/plural mismatch (poulet/poulets)
    const itemCat = i.cat.toLowerCase();
    const filterCat = cat.toLowerCase();

    // Simple category matching with loose equality for singular/plural
    const catMatch = filterCat === 'all' ||
      itemCat === filterCat ||
      itemCat === filterCat + 's' ||
      filterCat === itemCat + 's';

    const searchMatch = i.title.toLowerCase().includes(query.toLowerCase()) ||
      i.desc.toLowerCase().includes(query.toLowerCase());

    return catMatch && searchMatch;
  }), [query, cat, items]);

  const categories = [
    { id: 'all', label: 'Tous les Plats', icon: 'all' },
    { id: 'poulet', label: 'Poulets Rôtis', icon: 'poulets' },
    { id: 'coquelet', label: 'Coquelets', icon: 'coquelets' },
    { id: 'mechoui', label: 'Méchouis', icon: 'mechouis' },
    { id: 'grillade', label: 'Grillades', icon: 'grillades' },
    { id: 'accompagnement', label: 'Accompagnements', icon: 'salades' },
    { id: 'salade', label: 'Salades', icon: 'salades' },
    { id: 'boissons', label: 'Boissons', icon: 'boissons' },
    { id: 'jus', label: 'Jus Frais', icon: 'jus' },
    { id: 'menu', label: 'Menus', icon: 'all' }
  ];

  return (
    <div className="menu-page-container" style={{ paddingTop: 24 }}>
      <div className="container">
        <div className="section-title">
          <div>
            <h2><span>Notre</span> <span style={{ color: 'var(--accent)' }}>Menu</span></h2>
            <div className="section-subtitle">Découvrez notre sélection de grillades au feu de bois</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-container-mobile" style={{ background: 'linear-gradient(135deg,rgba(220,20,20,0.08),rgba(220,20,20,0.04))', border: '2px solid rgba(220,20,20,0.15)', borderRadius: '18px', padding: '32px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--card)', border: '2px solid var(--border)', borderRadius: '14px', padding: '14px 18px', transition: 'all 0.3s' }}>
            <IconSearch />
            <input
              placeholder="Rechercher un plat..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: '15px', fontWeight: 500 }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: '4px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', transition: 'all 0.3s' }}
              >
                <IconClose />
              </button>
            )}
          </div>
        </div>

        {/* Filter Categories */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '16px' }}>
            <IconFilter />
            <label style={{ color: 'var(--text)', fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Filtrer par Catégorie</label>
          </div>
          <div className="category-filters-mobile" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: '2px solid',
                  background: cat === c.id ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : 'var(--card)',
                  color: cat === c.id ? '#ffffff' : 'var(--text)',
                  borderColor: cat === c.id ? 'transparent' : 'var(--border)',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: cat === c.id ? '0 4px 15px rgba(220,20,20,0.3)' : 'none',
                  textTransform: 'capitalize',
                  minHeight: '44px'
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', padding: '0 8px' }}>
          <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '15px' }}>
            <span style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontWeight: 900 }}>{filteredItems.length}</span>
            <span style={{ color: 'var(--muted)', marginLeft: '8px' }}>{filteredItems.length === 1 ? 'plat' : 'plats'} trouvé(s)</span>
          </div>
          {(query || cat !== 'all') && (
            <button
              onClick={() => { setQuery(''); setCat('all') }}
              style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 700, padding: '6px 12px', borderRadius: '8px', transition: 'all 0.3s', fontSize: '14px' }}
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>

        {/* Menu Grid */}
        <div className="menu-grid">
          {filteredItems.map(it => <ProductCard key={it.id} item={it} />)}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--muted)' }}>
            <div style={{ marginBottom: '16px', color: 'var(--muted)' }}><IconPlate /></div>
            <h3 style={{ color: 'var(--text)', marginBottom: '8px', fontSize: '24px' }}>Aucun plat trouvé</h3>
            <p style={{ marginBottom: '24px', fontSize: '16px' }}>Essayez d\'ajuster vos filtres de recherche</p>
            <button onClick={() => { setQuery(''); setCat('all') }} className="btn primary">Réinitialiser les filtres</button>
          </div>
        )}
      </div>
    </div>
  )
}

function ProductPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Try to load from Supabase first, fallback to SAMPLE_MENU
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { getMenuItems } = await import('./supabaseClient');
        const result = await getMenuItems();
        if (result.success && result.items?.length > 0) {
          const found = result.items.find(x => String(x.id) === id);
          if (found) {
            setItem({
              id: found.id,
              title: found.title,
              desc: found.description || '',
              price: found.price,
              img: found.image_url || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900',
              category: found.category
            });
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        console.log('Fallback to sample menu');
      }
      // Fallback to SAMPLE_MENU
      const sample = SAMPLE_MENU.find(x => String(x.id) === id);
      setItem(sample || { title: 'Non trouvé', desc: '', price: 0, img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900' });
      setLoading(false);
    };
    loadProduct();
  }, [id]);

  const { addToCart } = useOrder();
  const [qty, setQty] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const add = () => {
    addToCart({ ...item, qty });
    setShowModal(true);
    setTimeout(() => setShowModal(false), 2500);
  }

  return (
    <div className="container" style={{ paddingTop: 40 }}>
      {loading || !item ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>Chargement...</div>
      ) : (
        <>
          <Link to="/menu" style={{ color: 'var(--accent)', textDecoration: 'none', marginBottom: '24px', display: 'inline-flex', alignItems: 'center', gap: 8, transition: 'all 0.3s', padding: '8px 12px', borderRadius: '8px' }} onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(220,20,20,0.1)'; e.currentTarget.style.transform = 'translateX(-4px)' }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateX(0)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            Retour au Menu
          </Link>
          <div className="product-page">
            <div className="product-hero"><img src={item.img} alt={item.title} style={{ width: '100%', height: 'auto', display: 'block' }} /></div>
            <div>
              <small style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase' }}>Spécialité</small>
              <h2 style={{ color: 'var(--text)', marginTop: '8px', marginBottom: '16px', fontSize: '32px' }}>{item.title}</h2>
              <p style={{ color: 'var(--muted)', fontSize: '16px', lineHeight: 1.6, marginBottom: '24px' }}>{item.desc}</p>

              <div style={{ background: 'var(--luxury-dark)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', marginBottom: '24px', transition: 'all 0.3s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(220,20,20,0.4)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(220,20,20,0.15)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px', textTransform: 'uppercase' }}>Prix unitaire</div>
                <div style={{ fontWeight: 900, color: 'var(--accent)', fontSize: '36px' }}>{item.price} DH</div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', color: 'var(--text)', fontWeight: 700, marginBottom: '8px' }}>Quantité</label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <button className="btn" onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: '48px', height: '48px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 900 }}>−</button>
                  <input type="number" value={qty} min={1} max={99} onChange={e => setQty(Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1)))} style={{ width: '100px', padding: '12px', borderRadius: '10px', border: '2px solid var(--border)', background: 'var(--luxury-dark)', color: 'var(--text)', textAlign: 'center', fontWeight: 700, fontSize: '16px' }} />
                  <button className="btn" onClick={() => setQty(Math.min(99, qty + 1))} style={{ width: '48px', height: '48px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 900 }}>+</button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button className="btn primary" onClick={add} style={{ padding: '16px', fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%' }}>
                  <IconCart />
                  Ajouter au Panier
                </button>
                <Link to="/cart" className="btn" style={{ padding: '16px', fontSize: '16px', fontWeight: 800, textAlign: 'center', textDecoration: 'none', width: '100%' }}>Voir le Panier</Link>
                <Link to="/menu" className="btn" style={{ padding: '16px', fontSize: '16px', fontWeight: 800, textAlign: 'center', textDecoration: 'none', width: '100%' }}>Retour au Menu</Link>
              </div>
            </div>
          </div>
          <Modal
            isOpen={showModal}
            title={<span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><IconCheck /> Ajouté au Panier</span>}
            message={`${qty} × ${item.title} a été ajouté à votre panier.`}
            onClose={() => setShowModal(false)}
          />
        </>
      )}
    </div>
  )
}

// ---------- Cart Page (Refactored to use OrderContext) ----------
function CartPage() {
  const { cart, updateQuantity, removeFromCart, subtotal, total } = useOrder();

  // Use OrderContext totals for consistency with Checkout
  const tax = Math.round(subtotal * 0.1);

  const inc = (id) => {
    const item = cart.find(i => i.id === id);
    if (item) updateQuantity(id, item.qty + 1);
  };

  const dec = (id) => {
    const item = cart.find(i => i.id === id);
    if (item) updateQuantity(id, item.qty - 1);
  };

  return (
    <div className="container" style={{ paddingTop: 40, minHeight: '60vh' }}>
      <div className="section-title">
        <div>
          <h2><span>Votre</span> <span style={{ color: 'var(--accent)' }}>Panier</span></h2>
          <div style={{ color: 'var(--muted)' }}>Vérifiez vos articles avant de commander</div>
        </div>
      </div>

      <div className="cart-grid">
        <div className="cart-items">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)', background: 'var(--card)', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <div style={{ marginBottom: 16, opacity: 0.5 }}><IconCartLarge /></div>
              <p>Votre panier est vide</p>
              <Link to="/menu" className="btn primary" style={{ marginTop: 16, display: 'inline-block', textDecoration: 'none' }}>Découvrir le Menu</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {cart.map(ci => (
                <div key={ci.id} className="card-item-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--card)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <div>
                    <strong style={{ color: 'var(--text)', fontSize: '16px', display: 'block', marginBottom: '6px' }}>{ci.title}</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '14px' }}>{ci.price} DH × <strong>{ci.qty}</strong> = <strong style={{ color: 'var(--accent)' }}>{(ci.price * ci.qty).toLocaleString()}</strong> DH</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn" onClick={() => dec(ci.id)} style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 900 }}>−</button>
                    <button className="btn" onClick={() => inc(ci.id)} style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 900 }}>+</button>
                    <button className="btn" onClick={() => removeFromCart(ci.id)} style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(220,100,100,0.1)', color: '#d64545', borderColor: 'rgba(220,100,100,0.2)', fontSize: '18px' }}><IconClose /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cart-summary">
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 24px', color: 'var(--text)' }}>Résumé de la Commande</h3>

            {cart.length > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Sous-total</span>
                  <span style={{ color: 'var(--text)', fontWeight: 600 }}>{subtotal.toLocaleString()} DH</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Taxes (10%)</span>
                  <span style={{ color: 'var(--text)', fontWeight: 600 }}>{tax.toLocaleString()} DH</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', fontSize: '18px' }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 900 }}>Total</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 900 }}>{total.toLocaleString()} DH</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Link to="/checkout" className="btn primary" style={{ width: '100%', padding: '14px', textAlign: 'center', textDecoration: 'none' }}>Procéder au Paiement</Link>
                  <Link to="/menu" className="btn" style={{ width: '100%', padding: '14px', textAlign: 'center', textDecoration: 'none' }}>Continuer les Achats</Link>
                </div>
              </>
            )}

            {cart.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '14px' }}>
                Ajoutez des articles pour voir le résumé
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ReservePage() {
  const [reservations, setReservations] = useState([]); // Session-only history
  const [form, setForm] = useState({ name: '', phone: '', date: '', time: '', guests: '2', notes: '' });
  const [lastReservation, setLastReservation] = useState(null); // Store submitted values for success modal
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.date || !form.time) {
      alert('Veuillez remplir tous les champs obligatoires');
      return
    }

    setIsSubmitting(true);
    try {
      const { createReservation } = await import('./supabaseClient');
      const result = await createReservation(form);

      if (result.success) {
        const savedReservation = { ...form, id: result.reservation?.id || Date.now(), created: new Date().toISOString() };
        setReservations([...reservations, savedReservation]);
        setLastReservation({ date: form.date, time: form.time, guests: form.guests }); // Store for modal before reset
        setForm({ name: '', phone: '', date: '', time: '', guests: '2', notes: '' });
        setShowModal(true);
      } else {
        alert('Erreur: ' + (result.error || 'Impossible de créer la réservation'));
      }
    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div className="container">
      <div className="section-title"><div><h2><span>Réserver une</span> <span style={{ color: 'var(--accent)' }}>Table</span></h2><div style={{ color: 'var(--muted)' }}>Réservez votre expérience culinaire parfaite</div></div></div>
      <form className="form reserve-form-container" onSubmit={submit} style={{ maxWidth: 640, marginTop: 12 }}>
        <input placeholder="Nom complet" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Téléphone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
          <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} required />
        </div>
        <select value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })}>
          <option>1 Personne</option><option>2 Personnes</option><option>3 Personnes</option><option>4 Personnes</option><option>5 Personnes</option><option>6+ Personnes</option>
        </select>
        <textarea placeholder="Demandes spéciales ou notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3}></textarea>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Confirmation...' : 'Confirmer la Réservation'}
          </button>
        </div>
      </form>

      {reservations.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h3 style={{ color: 'var(--text)' }}>Vos Réservations Récentes</h3>
          {reservations.slice().reverse().map(r => (
            <div key={r.id} className="card" style={{ marginTop: 8 }}>
              <strong style={{ color: 'var(--text)' }}>{r.name}</strong> — {r.date} à {r.time} ({r.guests} {r.guests === '1' ? 'Personne' : 'Personnes'})
              <div style={{ color: 'var(--muted)' }}>📞 {r.phone} • {r.notes}</div>
              <div style={{ color: 'var(--accent)', fontSize: '12px', marginTop: 4 }}>✓ Demande envoyée</div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        title={<span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><IconCheck /> Réservation Confirmée</span>}
        message={lastReservation ? `Votre table pour ${lastReservation.guests} a été réservée pour ${lastReservation.date} à ${lastReservation.time}. Nous avons hâte de vous accueillir!` : 'Votre réservation a été envoyée. Nous avons hâte de vous accueillir!'}
        onClose={() => { setShowModal(false); setLastReservation(null); }}
      />
    </div>
  )
}

function ContactPage() {
  const [messages, setMessages] = useState([]); // Session-only history
  const [form, setForm] = useState({ name: '', contact: '', msg: '' });
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  const submit = async e => {
    e.preventDefault();
    if (!form.name || !form.contact || !form.msg) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    setIsSubmitting(true);
    try {
      let result;
      if (executeRecaptcha && isSupabaseConfigured()) {
        const token = await executeRecaptcha('contact');
        result = await submitContactWithRecaptcha(token, form);
      } else {
        const { createContactMessage } = await import('./supabaseClient');
        result = await createContactMessage(form);
      }

      if (result.success) {
        setMessages([...messages, { ...form, id: result.message?.id || Date.now(), created: new Date().toISOString() }]);
        setShowModal(true);
        setForm({ name: '', contact: '', msg: '' });
      } else {
        alert('Erreur: ' + (result.error || 'Impossible d\'envoyer le message'));
      }
    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div className="container">
      <div className="section-title"><div><h2><span>Nous</span> <span style={{ color: 'var(--accent)' }}>Contacter</span></h2><div style={{ color: 'var(--muted)' }}>Nous aimerions entendre parler de vous</div></div></div>
      <form onSubmit={submit} className="form contact-form-container" style={{ maxWidth: 640, margin: '0 auto' }}>
        <input placeholder="Nom complet" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Email ou Téléphone" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} required />
        <textarea placeholder="Votre message" value={form.msg} onChange={e => setForm({ ...form, msg: e.target.value })} rows={5} required></textarea>
        <button className="btn primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Envoi...' : 'Envoyer le Message'}
        </button>
      </form>

      {messages.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h3 style={{ color: 'var(--text)' }}>Messages Envoyés (Session)</h3>
          {messages.slice().reverse().map(m => (
            <div key={m.id} className="card" style={{ marginTop: 8 }}><strong style={{ color: 'var(--text)' }}>{m.name}</strong> • {m.contact}<div style={{ color: 'var(--muted)', marginTop: 8 }}>{m.msg}</div><div style={{ color: 'var(--accent)', fontSize: '12px', marginTop: 4 }}>✓ Envoyé</div></div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        title={<span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><IconCheck /> Message Envoyé</span>}
        message="Merci de nous avoir contactés. Nous vous répondrons dès que possible!"
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}

// ---------- Unauthorized Page ----------
function UnauthorizedPage() {
  return (
    <div className="container" style={{ paddingTop: 80, textAlign: 'center', minHeight: '60vh' }}>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', background: 'rgba(239,68,68,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
          border: '2px solid rgba(239,68,68,0.2)'
        }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h1 style={{ color: 'var(--text)', fontSize: 32, marginBottom: 16 }}>Accès Refusé</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 32, lineHeight: 1.6 }}>
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </p>
        <Link to="/" className="btn primary" style={{ textDecoration: 'none' }}>
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}

// ---------- Document title for SEO / browser tab ----------
const TITLE_MAP = {
  '/': 'Coq Magic - Restaurant & Livraison',
  '/menu': 'Menu - Coq Magic',
  '/cart': 'Panier - Coq Magic',
  '/checkout': 'Commander - Coq Magic',
  '/reserve': 'Réservation - Coq Magic',
  '/contact': 'Contact - Coq Magic',
  '/account': 'Mon Compte - Coq Magic',
  '/login': 'Connexion - Coq Magic',
  '/signup': 'Inscription - Coq Magic',
  '/admin': 'Tableau de bord - Coq Magic'
};
function DocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const base = TITLE_MAP[pathname] || 'Coq Magic - Restaurant & Livraison';
    document.title = base;
  }, [pathname]);
  return null;
}

// ---------- Main App ----------
export default function App() {
  return (
    <PasswordGate>
      <Router>
        <DocumentTitle />
        <AuthProvider>
          <OrderProvider>
            <div className="app">
              <Routes>
                <Route path="/" element={<><HeaderWrapper /><Home /><Footer /></>} />
                <Route path="/menu" element={<><HeaderWrapper /><MenuPage /><Footer /></>} />
                <Route path="/product/:id" element={<><HeaderWrapper /><ProductPage /><Footer /></>} />
                <Route path="/cart" element={<><HeaderWrapper /><CartPage /><Footer /></>} />
                <Route path="/checkout" element={<><HeaderWrapper /><CheckoutPage /><Footer /></>} />
                <Route path="/reserve" element={<><HeaderWrapper /><ReservePage /><Footer /></>} />
                <Route path="/contact" element={<><HeaderWrapper /><ContactPage /><Footer /></>} />
                <Route path="/account" element={<><HeaderWrapper /><AccountPage /><Footer /></>} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/admin" element={
                  <ProtectedRoute requiredRole="equipier">
                    <><HeaderWrapper /><AdminDashboard /><Footer /></>
                  </ProtectedRoute>
                } />
                <Route path="/unauthorized" element={<><HeaderWrapper /><UnauthorizedPage /><Footer /></>} />
                <Route path="*" element={<><HeaderWrapper /><div className="container"><h2>404 - Page Not Found</h2></div><Footer /></>} />
              </Routes>
            </div>
          </OrderProvider>
        </AuthProvider>
      </Router>
    </PasswordGate>
  )
}

function HeaderWrapper() {
  const { cart } = useOrder();
  const { user, profile, signOut } = useAuth();
  return <Header cartCount={cart.reduce((s, i) => s + i.qty, 0)} user={user} profile={profile} onLogout={signOut} />;
}
