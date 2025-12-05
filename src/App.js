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
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';

// ---------- Styling injection (keeps file portable) ----------
const INJECT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Unbounded:wght@600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
@keyframes fadeInUp{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeInDown{from{opacity:0;transform:translateY(-40px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideInLeft{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideInRight{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
@keyframes glow{0%,100%{filter:drop-shadow(0 0 8px rgba(220,20,20,0.3))}50%{filter:drop-shadow(0 0 20px rgba(220,20,20,0.6))}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.7}}
@keyframes carouselScrollLeft{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
@keyframes carouselScrollRight{0%{transform:translateX(-100%)}100%{transform:translateX(0)}}
@keyframes carouselScrollCenter{0%{transform:translateX(-200px)}50%{transform:translateX(0)}100%{transform:translateX(200px)}}
@keyframes fireFlicker{0%{text-shadow:0 0 10px rgba(220,20,20,0.4),0 0 20px rgba(220,20,20,0.2);opacity:0.85}25%{text-shadow:0 0 20px rgba(220,20,20,0.6),0 0 30px rgba(255,100,0,0.3);opacity:1}50%{text-shadow:0 0 15px rgba(220,20,20,0.5),0 0 25px rgba(220,20,20,0.2);opacity:0.9}75%{text-shadow:0 0 25px rgba(255,140,66,0.4),0 0 35px rgba(220,20,20,0.3);opacity:1}100%{text-shadow:0 0 10px rgba(220,20,20,0.4),0 0 20px rgba(220,20,20,0.2);opacity:0.85}}
:root{--bg:#0a0a0a;--card:#1a1a1a;--muted:#999999;--accent:#dc1414;--accent2:#ff3333;--gold:#e63946;--white:#ffffff;--dark-overlay:rgba(10,10,10,0.95);--luxury-dark:#1f1f1f;--text:#ffffff;--border:#2a2a2a}
*{box-sizing:border-box}
html,body,#root{height:100%;scroll-behavior:smooth}
body{margin:0;font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;letter-spacing:-0.3px}
.app{min-height:100vh;display:flex;flex-direction:column;background:#0a0a0a}
.header{position:sticky;top:0;z-index:95;background:transparent;border:none;box-shadow:none;backdrop-filter:none;padding:0}
.nav{max-width:1600px;margin:0 auto;padding:20px 60px;display:flex;align-items:center;justify-content:space-between;gap:60px;background:rgba(10,10,10,0.5);backdrop-filter:blur(20px);border-bottom:1px solid rgba(220,20,20,0.1);margin-bottom:0}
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
.hero{height:100vh;min-height:700px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:linear-gradient(135deg,#0a0a0a 0%,#1a1a1a 50%,#0f0f0f 100%)}
.hero-inner{max-width:1400px;margin:0 auto;padding:0 80px;display:grid;grid-template-columns:1fr 1fr;gap:100px;align-items:center;width:100%;z-index:2}
.hero .left h1{font-family:'Playfair Display',serif;color:var(--text);font-size:92px;font-weight:900;margin:0;padding:0;letter-spacing:-1px;line-height:1.0;animation:slideInLeft 1s ease-out;text-shadow:none;background:linear-gradient(135deg,var(--text),var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;display:block}
.hero .left p{color:var(--muted);max-width:600px;font-size:18px;line-height:1.8;animation:fadeInUp 1s ease-out 0.2s both;font-weight:400;margin:20px 0 32px;letter-spacing:0.2px}
.hero-buttons{display:flex;gap:16px;margin-top:28px;animation:fadeInUp 1s ease-out 0.3s both;flex-wrap:wrap}
.hero-card{background:rgba(255,255,255,0.7);padding:60px;border-radius:24px;box-shadow:0 20px 60px rgba(255,140,66,0.08);backdrop-filter:blur(20px);border:2px solid rgba(255,140,66,0.15);animation:slideInRight 1s ease-out;min-height:fit-content;display:flex;flex-direction:column;justify-content:flex-start;position:relative;overflow:hidden;align-self:center}
.hero-card::before{content:'';position:absolute;top:0;right:0;width:200px;height:200px;background:radial-gradient(circle,rgba(255,140,66,0.1),transparent);border-radius:50%;z-index:1}
.hero-card h4{margin:0;color:var(--accent);font-size:11px;text-transform:uppercase;letter-spacing:4px;margin-bottom:20px;font-weight:800;font-family:'Unbounded',sans-serif;position:relative;z-index:2}
.hero-card strong{color:var(--text);font-size:24px;display:block;margin-bottom:16px;position:relative;z-index:2}

/* sections - Modern Advanced Design */
.container{max-width:1400px;margin:0 auto;padding:80px 80px}
.section-title{display:flex;align-items:end;justify-content:space-between;margin-bottom:48px}
.section-title h2{margin:0;color:var(--text);font-family:'Playfair Display',serif;font-size:56px;font-weight:900;letter-spacing:-0.5px;background:linear-gradient(135deg,var(--text),var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.section-subtitle{color:var(--muted);font-size:16px;margin-top:12px;font-weight:400;letter-spacing:0.2px}
.menu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:40px;margin-top:60px}
.card{background:var(--card);border-radius:16px;padding:20px;box-shadow:0 8px 24px rgba(0,0,0,0.06);border:1px solid var(--border);transition:all 0.3s;overflow:hidden;position:relative}
.card::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--accent),var(--gold));transform:scaleX(0);transform-origin:left;transition:transform 0.3s}
.card:hover{transform:translateY(-12px);border-color:rgba(255,140,66,0.3);box-shadow:0 16px 40px rgba(255,140,66,0.12)}
.card:hover::before{transform:scaleX(1)}
.thumb{height:200px;border-radius:14px;overflow:hidden;margin-bottom:20px;background:linear-gradient(135deg,#1a1a1a,#0f0f0f)}
.thumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.3s}
.card:hover .thumb img{transform:scale(1.08)}
.card h3{margin:16px 0 12px;color:var(--text);font-weight:800;font-size:20px;line-height:1.3}
.card-desc{color:var(--muted);font-size:14px;margin-bottom:18px;line-height:1.6;font-weight:400}
.price{color:var(--accent);font-weight:900;margin-top:20px;font-size:26px}
.actions{display:flex;gap:12px;margin-top:20px}
.actions .btn{flex:1}
.btn{padding:12px 22px;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer;font-weight:700;transition:all 0.3s;font-size:14px;letter-spacing:0.3px;text-decoration:none;display:inline-block}
.btn:hover{background:var(--luxury-dark);border-color:rgba(220,20,20,0.25);transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,0.06)}
.btn.primary{background:linear-gradient(135deg,var(--accent),var(--gold));border:0;color:#ffffff;font-weight:900;box-shadow:0 4px 15px rgba(255,140,66,0.2);font-family:'Unbounded',sans-serif;letter-spacing:0.5px;text-decoration:none}
.btn.primary:hover{box-shadow:0 6px 25px rgba(220,20,20,0.35);transform:translateY(-3px);background:linear-gradient(135deg,#dc1414,#e63946)}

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
.testimonial{background:var(--card);padding:40px;border-radius:16px;border-left:none;transition:all 0.3s;border:1px solid var(--border);position:relative;box-shadow:0 8px 24px rgba(0,0,0,0.04)}
.testimonial::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,var(--accent),var(--gold));opacity:0;transition:opacity 0.3s}
.testimonial:hover{transform:translateY(-10px);border-color:rgba(255,140,66,0.2);box-shadow:0 12px 36px rgba(255,140,66,0.1)}
.testimonial:hover::before{opacity:1}
.testimonial-stars{color:var(--accent);font-size:18px;margin-bottom:16px;letter-spacing:2px;font-weight:900}
.testimonial-text{color:var(--text);font-size:16px;line-height:1.7;margin-bottom:20px;font-weight:400}
.testimonial-author{color:var(--accent);font-weight:900;font-size:15px;font-family:'Unbounded',sans-serif;letter-spacing:0.3px}
.testimonial-role{color:var(--muted);font-size:13px;margin-top:6px;font-weight:400}

/* banner */
.banner{background:linear-gradient(135deg,var(--accent),var(--gold));padding:32px 24px;border-radius:16px;margin-bottom:40px;color:var(--white);text-align:center;box-shadow:0 10px 40px rgba(198,127,61,0.3)}
.banner h3{margin:0 0 8px;font-size:28px;font-weight:900}
.banner p{margin:0;opacity:0.95;font-size:16px}

/* footer */
.footer{background:linear-gradient(180deg,#1a1a1a 0%,#0f0f0f 100%);border-top:2px solid rgba(220,20,20,0.2);padding:80px 80px 40px;margin-top:auto}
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

/* ========================================================================== */
/* RESPONSIVE FOR PHONES & TABLETS ONLY (max-width: 768px) */
/* ========================================================================== */

@media (max-width:768px){
  .nav{padding:10px 16px;gap:20px}
  .brand{font-size:14px;gap:6px}
  .logo-svg{width:32px;height:32px}
  .nav-links{display:none;gap:16px;font-size:10px}
  .nav-links a{font-size:10px;letter-spacing:0.5px}
  .cta{padding:8px 16px;font-size:11px}
  .cart-nav-btn{padding:8px 10px}
  
  .hero{height:auto;min-height:500px}
  .hero-inner{padding:24px 16px;gap:20px;flex-direction:column}
  .hero .left h1{font-size:36px}
  .hero .left p{font-size:13px;margin:12px 0 16px}
  .hero-buttons{flex-direction:column;gap:10px;margin-top:16px}
  .hero-buttons .btn{width:100%;padding:9px 14px;font-size:11px}
  .hero-card{padding:20px;gap:12px}
  .hero-card h4{font-size:9px;margin-bottom:10px}
  .hero-card strong{font-size:13px;margin-bottom:10px}
  
  .container{padding:32px 16px}
  .section-title{margin-bottom:24px;flex-direction:column;gap:10px}
  .section-title h2{font-size:28px}
  .section-subtitle{font-size:12px}
  
  .menu-grid{grid-template-columns:repeat(2,1fr);gap:16px;margin-top:24px}
  .card{padding:12px}
  .thumb{height:120px;margin-bottom:12px}
  .card h3{font-size:12px;margin:10px 0 6px}
  .card-desc{font-size:10px}
  .price{font-size:16px;margin-top:10px}
  .btn{padding:8px 12px;font-size:11px}
  .btn.primary{padding:8px 12px}
  
  .footer{padding:32px 16px 20px}
  .footer-content{grid-template-columns:1fr 1fr;gap:24px}
  .footer-section h4{font-size:11px;margin-bottom:12px}
  .footer-section p{font-size:10px;line-height:1.5}
  .footer-links{gap:8px}
  .footer-links a{font-size:10px}
  .footer-bottom{font-size:9px}
  .social-links{gap:8px}
  .social-links a{width:36px;height:36px;font-size:14px}
  
  .cart-button{right:12px;bottom:12px;padding:10px 12px;font-size:10px}
  .cart-panel{right:12px;bottom:60px;width:calc(100% - 24px);padding:12px}
  
  .testimonial{padding:16px}
  .testimonial-stars{font-size:14px}
  .testimonial-text{font-size:11px}
  .testimonial-author{font-size:11px}
  .testimonial-role{font-size:9px}
  
  .product-page{grid-template-columns:1fr;gap:20px}
  .product-hero{max-height:280px}
  
  .form{padding:16px}
  .form input,.form textarea,.form select{padding:10px 12px;font-size:12px;margin-bottom:12px}
  
  .modal{padding:16px;width:calc(100% - 24px)}
  .modal h2{font-size:18px;margin-bottom:12px}
  .modal p{font-size:11px}
  .modal-actions{flex-direction:column}
  .modal-actions .btn{width:100%}
  
  .banner{padding:16px 12px}
  .banner h3{font-size:18px;margin-bottom:6px}
  
  .admin{grid-template-columns:1fr;gap:20px}
}

@media (max-width:600px){
  .nav{padding:8px 12px;gap:12px}
  .brand{font-size:12px;gap:4px}
  .logo-svg{width:28px;height:28px}
  
  .hero{min-height:420px}
  .hero-inner{padding:16px 12px;gap:12px}
  .hero .left h1{font-size:28px}
  .hero .left p{font-size:11px;margin:10px 0 12px}
  .hero-buttons{gap:8px;margin-top:12px}
  .hero-buttons .btn{padding:7px 10px;font-size:9px}
  .hero-card{padding:14px}
  .hero-card h4{font-size:7px;margin-bottom:8px}
  .hero-card strong{font-size:10px;margin-bottom:8px}
  
  .container{padding:20px 12px}
  .section-title h2{font-size:22px}
  .section-subtitle{font-size:10px}
  
  .menu-grid{grid-template-columns:1fr;gap:12px}
  .card{padding:10px}
  .thumb{height:100px;margin-bottom:10px}
  .card h3{font-size:11px;margin:8px 0 4px}
  .card-desc{font-size:9px}
  .price{font-size:13px}
  .btn{padding:6px 10px;font-size:9px}
  
  .footer{padding:20px 12px 12px}
  .footer-content{grid-template-columns:1fr;gap:16px}
  .footer-section h4{font-size:9px;margin-bottom:8px}
  .footer-section p{font-size:9px}
  .social-links{gap:6px}
  .social-links a{width:30px;height:30px;font-size:12px}
  
  .cart-button{right:8px;bottom:8px;padding:8px 10px;font-size:8px}
  .cart-panel{right:8px;bottom:50px;width:calc(100% - 16px);padding:10px}
  
  .testimonial{padding:12px}
  .testimonial-text{font-size:10px}
  .testimonial-author{font-size:10px}
  
  .form{padding:12px}
  .form input,.form textarea,.form select{padding:8px 10px;font-size:10px}
  
  .modal{padding:12px;width:calc(100% - 20px)}
  .modal h2{font-size:16px}
  .modal p{font-size:10px}
  
  .admin{gap:16px}
}
`;



if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = INJECT_CSS; document.head.appendChild(style);
}

// ---------- Sample dataset (expanded) ----------
const SAMPLE_MENU = [
  // POULETS (Whole grilled chickens)
  {id:101,title:'Poulet Fermier Rôti',cat:'poulets',desc:'Poulet fermier entier aux herbes de Provence et citron frais',price:280,img:'/assets/menu/486505443_653224453981742_2717349209824111003_n.jpg'},
  {id:102,title:'Poulet Garni',cat:'poulets',desc:'Poulet rôti servir avec légumes grillés et sauce maison',price:320,img:'/assets/menu/500131425_699838215987032_4381003076473150448_n.jpg'},
  {id:103,title:'Demi Poulet Premium',cat:'poulets',desc:'Demi poulet rôti au feu de bois avec frites maison',price:180,img:'/assets/menu/502520394_701970282440492_185943894896886123_n.jpg'},
  
  // COQUELETS (Baby chickens)
  {id:201,title:'Coquelet Rôti',cat:'coquelets',desc:'Jeune poulet fermier rôti aux épices',price:240,img:'/assets/menu/524260736_743742804929906_7168297407142944157_n.jpg'},
  {id:202,title:'Coquelet Double',cat:'coquelets',desc:'Deux coquelets rôtis à la braise avec accompagnements',price:400,img:'/assets/menu/525311389_746771377960382_79534211007598000_n.jpg'},
  
  // MÉCHOUIS (Whole roasted animals)
  {id:301,title:'Méchoui Agneau',cat:'mechouis',desc:'Agneau entier rôti lentement au feu de bois, saveur authentique',price:480,img:'/assets/menu/525682344_745859348051585_7909368640683066328_n.jpg'},
  {id:302,title:'Méchoui Chèvre',cat:'mechouis',desc:'Chèvre jeune rôtie avec sauce béarnaise',price:420,img:'/assets/menu/525811360_746756687961851_6361567346188804258_n.jpg'},
  {id:303,title:'Méchoui Mixte',cat:'mechouis',desc:'Sélection d\'agneau et chèvre pour partager',price:620,img:'/assets/menu/540225905_772010765436443_1447915217376967714_n.jpg'},
  
  // GRILLADES (Mixed grills)
  {id:401,title:'Assortiment Grillade',cat:'grillades',desc:'Sélection de viandes rôties au feu de bois',price:550,img:'/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg'},
  {id:402,title:'Côtes d\'Agneau Rôties',cat:'grillades',desc:'Côtes d\'agneau grillées au feu de bois avec herbes fraîches',price:380,img:'/assets/menu/547982097_782451081059078_3851315465183214248_n.jpg'},
  {id:403,title:'Kébab Maison',cat:'grillades',desc:'Brochette de viande mariée et grillée à la perfection',price:220,img:'/assets/menu/548647713_783994197571433_3016064773641344128_n.jpg'},
  
  // SALADES
  {id:501,title:'Salade Coq Magic',cat:'salades',desc:'Salade verte, légumes frais, fromage et vinaigrette maison',price:120,img:'/assets/menu/552212289_789826993654820_6268778218265962509_n.jpg'},
  {id:502,title:'Salade Méditerranéenne',cat:'salades',desc:'Tomates, concombre, olives, feta et huile d\'olive',price:140,img:'/assets/menu/554646692_791436556827197_8710864013122178493_n.jpg'},
  {id:503,title:'Salade de Jeunes Pousses',cat:'salades',desc:'Roquette, épinards, noisettes et sauce balsamique',price:130,img:'/assets/menu/557124617_794785546492298_2307654867107258961_n.jpg'},
  
  // BOISSONS (Drinks)
  {id:601,title:'Jus Orange Frais',cat:'boissons',desc:'Jus pressé à froid',price:45,img:'/assets/menu/570003544_816337147670471_1810991576075244509_n.jpg'},
  {id:602,title:'Jus Citron Menthe',cat:'boissons',desc:'Boisson rafraîchissante traditionnelle',price:50,img:'/assets/menu/571111861_817153550922164_5336922176833118175_n.jpg'},
  {id:603,title:'Café Marocain',cat:'boissons',desc:'Café corsé avec épices et menthe',price:30,img:'/assets/menu/571597850_815331741104345_3574222768965869709_n.jpg'},
  {id:604,title:'Thé à la Menthe',cat:'boissons',desc:'Thé traditionnel servir chaud',price:35,img:'/assets/menu/583335324_836284245675761_9116676398525065519_n.jpg'},
  {id:605,title:'Verre de Vin Rouge',cat:'boissons',desc:'Sélection du sommelier',price:65,img:'/assets/menu/584282387_836290955675090_5945154656933095939_n.jpg'},
  
  // JUS (Fresh juices)
  {id:701,title:'Jus Pomme Carotte',cat:'jus',desc:'Mélange frais de fruits et légumes',price:55,img:'/assets/menu/585483976_837489878888531_2547911776037091173_n.jpg'},
  {id:702,title:'Jus Ananas Frais',cat:'jus',desc:'Ananas frais pressé',price:60,img:'/assets/menu/589911925_843760518261467_8595966983092875529_n.jpg'},
  {id:703,title:'Jus Détox',cat:'jus',desc:'Betterave, pomme, gingembre',price:70,img:'/assets/menu/593295601_845839651386887_5604860664402313022_n.jpg'}
];

// ---------- Utilities ----------
const uid = (prefix='ID') => prefix + '-' + Math.random().toString(36).slice(2,9);

// Custom event dispatcher for cart updates
const cartEventEmitter = new EventTarget();
const dispatchCartUpdate = (cart) => cartEventEmitter.dispatchEvent(new CustomEvent('cartUpdate', { detail: cart }));

function useLocalState(key, initial){ 
  const [s,setS] = useState(()=>{ try{const v=localStorage.getItem(key); return v?JSON.parse(v):initial }catch(e){return initial}}); 
  useEffect(()=>{ 
    try{localStorage.setItem(key,JSON.stringify(s))}catch(e){} 
    if(key === 'coq_cart') dispatchCartUpdate(s);
  },[key,s]); 
  useEffect(()=>{ 
    const handleCartUpdate = (e)=>{ if(key === 'coq_cart') setS(e.detail); };
    cartEventEmitter.addEventListener('cartUpdate', handleCartUpdate);
    return ()=>cartEventEmitter.removeEventListener('cartUpdate', handleCartUpdate);
  },[key]);
  return [s,setS]; 
}

// ---------- Logo (SVG) ----------
function Logo({size=44}){
  return (
    <img src="/assets/440707205_460585529656664_5218452052846847678_n.png" alt="Coq Magic" style={{width:'72px',height:'72px',objectFit:'contain',filter:'drop-shadow(0 0 12px rgba(220,20,20,0.5))',transition:'all 0.3s',cursor:'pointer'}} />
  )
}

// ---------- SVG Icons ----------
function IconSearch(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg>
}

function IconFilter(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
}

function IconEmail(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
}

function IconPhone(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
}

function IconLocation(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
}

function IconFacebook(){
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
}

function IconInstagram(){
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor"/></svg>
}

function IconTwitter(){
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2s9 5 20 5a9.5 9.5 0 00-9-5.5c4.75 2.25 7-7 7-7s1.1 5.5-5.5 6.5"/></svg>
}

function IconLinkedIn(){
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
}

function IconCart(){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
}

// ---------- Modal System ----------
function Modal({isOpen, title, message, onClose, actions}){
  if(!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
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

function Footer(){
  return (
    <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Coq Magic</h4>
            <p>Découvrez l'excellence culinaire où la tradition rencontre l'innovation. Expérience gastronomique authentique au feu de bois.</p>
            <div className="social-links" style={{marginTop:'14px'}}>
              <a href="https://facebook.com/coqmagicrestaurant" target="_blank" rel="noopener noreferrer" title="Facebook" style={{display:'flex',alignItems:'center',justifyContent:'center',border:'none',cursor:'pointer',background:'var(--luxury-dark)',borderRadius:'10px',width:'44px',height:'44px',transition:'all 0.3s',color:'var(--accent)',fontSize:'18px',fontWeight:800,textDecoration:'none'}}>
                <IconFacebook/>
              </a>
              <a href="https://www.instagram.com/coqmagic/" target="_blank" rel="noopener noreferrer" title="Instagram" style={{display:'flex',alignItems:'center',justifyContent:'center',border:'none',cursor:'pointer',background:'var(--luxury-dark)',borderRadius:'10px',width:'44px',height:'44px',transition:'all 0.3s',color:'var(--accent)',fontSize:'18px',fontWeight:800,textDecoration:'none'}}>
                <IconInstagram/>
              </a>
              <a href="mailto:restocoq.nk@gmail.com" title="Email" style={{display:'flex',alignItems:'center',justifyContent:'center',border:'none',cursor:'pointer',background:'var(--luxury-dark)',borderRadius:'10px',width:'44px',height:'44px',transition:'all 0.3s',color:'var(--accent)',fontSize:'18px',fontWeight:800,textDecoration:'none'}}>
                <IconEmail/>
              </a>
            </div>
          </div>        
          <div className="footer-section">
            <h4>Liens Rapides</h4>
            <div className="footer-links">
              <Link to="/menu" onClick={() => window.scrollTo(0, 0)}>Menu Complet</Link>
              <Link to="/reserve" onClick={() => window.scrollTo(0, 0)}>Faire une Réservation</Link>
              <Link to="/contact" onClick={() => window.scrollTo(0, 0)}>Nous Contacter</Link>
              <Link to="/account" onClick={() => window.scrollTo(0, 0)}>Compte</Link>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Horaires</h4>
            <p><strong>Lundi - Jeudi</strong><br/>10:00 - 23:00</p>
            <p><strong>Vendredi - Samedi</strong><br/>10:00 - 00:00</p>
            <p><strong>Dimanche</strong><br/>10:00 - 22:00</p>
          </div>
          
          <div className="footer-section">
            <h4>Contact</h4>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:'12px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)'}}>
                <IconPhone/>
              </div>
              <div style={{margin:0,fontSize:'13px'}}>
                <div style={{color:'var(--text)',fontWeight:700}}>05 37 20 65 96</div>
                <div style={{color:'var(--muted)',fontSize:'12px'}}>Hassan</div>
              </div>
            </div>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:'12px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)'}}>
                <IconPhone/>
              </div>
              <div style={{margin:0,fontSize:'13px'}}>
                <div style={{color:'var(--text)',fontWeight:700}}>053777 77 78</div>
                <div style={{color:'var(--muted)',fontSize:'12px'}}>Agdal</div>
              </div>
            </div>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:'12px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)'}}>
                <IconPhone/>
              </div>
              <div style={{margin:0,fontSize:'13px'}}>
                <div style={{color:'var(--text)',fontWeight:700}}>05 37 56 39 06</div>
                <div style={{color:'var(--muted)',fontSize:'12px'}}>Hay Riad</div>
              </div>
            </div>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:'16px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)'}}>
                <IconPhone/>
              </div>
              <div style={{margin:0,fontSize:'13px'}}>
                <div style={{color:'var(--text)',fontWeight:700}}>05 37 80 11 00</div>
                <div style={{color:'var(--muted)',fontSize:'12px'}}>Salé</div>
              </div>
            </div>
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:'16px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)'}}>
                <IconEmail/>
              </div>
              <p style={{margin:0}}>restocoq.nk@gmail.com</p>
            </div>
            <p style={{marginTop:'14px',fontSize:'12px',color:'var(--muted)'}}>Événements privés & catering disponibles</p>
          </div>
        </div>
        
        <div style={{marginTop:60,paddingTop:60,borderTop:'1px solid var(--border)',position:'relative',overflow:'hidden',borderRadius:'12px',minHeight:'400px',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <video style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',objectFit:'cover',zIndex:1}} autoPlay muted loop playsInline preload="auto">
            <source src="/assets/videos/AQO7Vjy0kaFcaQxG5tCiBoW2lfOVWgqo2_FJ_wya_6dypjigQotj5eD7ECZBHVGdLhrEfwKMmZDPfzlUzRkvg-ARhRlKvDsdslOf6UY.mp4" type="video/mp4"/>
          </video>
          <div style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',background:'linear-gradient(135deg,rgba(10,10,10,0.6),rgba(15,15,15,0.6))',zIndex:2}}/>
          <div style={{position:'relative',zIndex:3,textAlign:'center',color:'var(--text)'}}>
            <h3 style={{fontSize:'36px',fontWeight:900,marginBottom:16}}>Découvrez Notre Art Culinaire</h3>
            <p style={{fontSize:'16px',color:'rgba(255,255,255,0.8)',marginBottom:24}}>Grillades authentiques au feu de bois, préparées avec passion</p>
            <Link to="/menu" onClick={() => window.scrollTo(0, 0)} className="btn primary">Voir le Menu Complet</Link>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>© 2024 Coq Magic. Tous droits réservés. | Élaboré avec passion pour les amateurs de bonne cuisine</p>
        </div>
    </footer>
  )
}

// ---------- App components ----------
function Header({cartCount}){
  return (
    <header className="header">
      <div className="nav">
        <Link to="/" className="brand">
          <Logo/>
          <div style={{textDecoration:'none',display:'flex',gap:'6px',alignItems:'center'}}>
            <span style={{color:'#ffffff',fontWeight:900,letterSpacing:'-0.3px'}}>Coq</span>
            <span style={{color:'var(--accent)',fontWeight:900,letterSpacing:'-0.3px'}}>Magic</span>
          </div>
        </Link>
        <nav className="nav-links">
          <Link to="/" onClick={() => window.scrollTo(0, 0)}>Accueil</Link>
          <Link to="/menu" onClick={() => window.scrollTo(0, 0)}>Menu</Link>
          <Link to="/reserve" onClick={() => window.scrollTo(0, 0)}>Réserver</Link>
          <Link to="/contact" onClick={() => window.scrollTo(0, 0)}>Contact</Link>
          <Link to="/account" onClick={() => window.scrollTo(0, 0)}>Mon Compte</Link>
        </nav>
        <Link to="/cart" className="cart-nav-btn" style={{position:'relative'}} onClick={() => window.scrollTo(0, 0)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{display:'block'}}>
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          {cartCount > 0 && (
            <span style={{position:'absolute',top:'-10px',right:'-8px',background:'var(--accent)',color:'#ffffff',borderRadius:'50%',width:'24px',height:'24px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'900',fontSize:'11px',boxShadow:'0 3px 10px rgba(220,20,20,0.4)',border:'2px solid #0a0a0a',animation:'pulse 2s infinite'}}>
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}

function Hero(){
  // Video background for hero section
  const heroVideo = '/assets/videos/AQONWYGfRoaiRLKFjqXZ3H_4OKruJqjPY1Tx0qK2_YTrXxb-TByzb-6QpCTV6d3hUG_eb0iSYdTZ2zs9-If0JURmirCoM8Vlt6vfd7s.mp4';
  return (
    <section className="hero" style={{position:'relative'}}>
      <video style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'center'}} autoPlay muted loop playsInline preload="auto">
        <source src={heroVideo} type="video/mp4"/>
      </video>
      <div className="hero-overlay" style={{background:'linear-gradient(135deg,rgba(10,10,10,0.5),rgba(15,15,15,0.5))'}} />
      <div className="hero-inner">
        <div className="left content">
          <small style={{color:'var(--accent)',fontWeight:900,fontSize:'12px',letterSpacing:'3px',textTransform:'uppercase',display:'block',marginBottom:'16px',fontFamily:"'Unbounded',sans-serif"}}>🔥 Grillades au Feu de Bois</small>
          <h1 style={{fontSize:'92px',lineHeight:'1',marginBottom:'0',maxWidth:'100%',overflow:'visible',letterSpacing:'-1px',paddingBottom:'12px'}}>Coq Magic</h1>
          <p style={{fontSize:'18px',lineHeight:'1.8',marginTop:'20px'}}>Restaurant spécialisé dans les grillades au feu de bois. Poulets, Coquelets, Méchouis rôtis lentement pour une saveur incomparable. Une expérience culinaire authentique qui ravit vos papilles.</p>
          <div className="hero-buttons" style={{marginTop:28,display:'flex',gap:20,flexWrap:'wrap'}}>
            <Link to="/reserve" onClick={() => window.scrollTo(0, 0)} className="btn primary">Réserver une Table</Link>
            <Link to="/menu" onClick={() => window.scrollTo(0, 0)} className="btn">Voir le Menu</Link>
          </div>
          
          {/* Free Livraison Badge */}
          <div style={{marginTop:32,display:'flex',alignItems:'center',gap:12,padding:'16px 20px',background:'linear-gradient(135deg,rgba(220,20,20,0.15),rgba(220,20,20,0.08))',borderRadius:'12px',border:'2px solid rgba(220,20,20,0.3)',width:'fit-content'}}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <div style={{fontSize:'14px',fontWeight:700,color:'var(--accent)'}}>Livraison GRATUITE</div>
          </div>
        </div>
        <aside className="hero-card" style={{background:'linear-gradient(135deg,rgba(26,26,26,0.95),rgba(31,31,31,0.9))',backdropFilter:'blur(10px)',border:'2px solid rgba(220,20,20,0.3)',boxShadow:'0 20px 60px rgba(220,20,20,0.15)'}}>
          <h4 style={{color:'var(--accent)'}}>Nos Spécialités</h4>
          <div style={{display:'flex',flexDirection:'column',gap:16,marginTop:24}}>
            <div style={{paddingBottom:'16px',borderBottom:'1px solid rgba(220,20,20,0.2)'}}>
              <div style={{color:'var(--accent)',fontSize:'12px',textTransform:'uppercase',letterSpacing:'2px',marginBottom:'8px',fontWeight:900}}>Poulets Rôtis</div>
              <strong style={{color:'var(--text)',fontSize:'16px',fontWeight:800}}>Entiers ou demis</strong>
            </div>
            <div style={{paddingBottom:'16px',borderBottom:'1px solid rgba(220,20,20,0.2)'}}>
              <div style={{color:'var(--accent)',fontSize:'12px',textTransform:'uppercase',letterSpacing:'2px',marginBottom:'8px',fontWeight:900}}>Coquelets</div>
              <strong style={{color:'var(--text)',fontSize:'16px',fontWeight:800}}>Jeunes poulets fermiers</strong>
            </div>
            <div>
              <div style={{color:'var(--accent)',fontSize:'12px',textTransform:'uppercase',letterSpacing:'2px',marginBottom:'8px',fontWeight:900}}>Méchouis</div>
              <strong style={{color:'var(--text)',fontSize:'16px',fontWeight:800}}>Agneau, chèvre</strong>
            </div>
          </div>
          <div style={{background:'linear-gradient(135deg,rgba(220,20,20,0.35),rgba(230,57,70,0.25))',padding:'20px 24px',borderRadius:'12px',textAlign:'center',border:'2px solid var(--accent)',marginTop:24,boxShadow:'0 8px 25px rgba(220,20,20,0.25)',backdropFilter:'blur(10px)'}}>
            <div style={{color:'rgba(255,255,255,0.8)',fontSize:'12px',textTransform:'uppercase',letterSpacing:'2px',marginBottom:'10px',fontWeight:900}}>Ouvert Aujourd\'hui</div>
            <div style={{fontWeight:900,color:'#ffffff',fontSize:'24px',textShadow:'0 2px 10px rgba(220,20,20,0.5)'}}>10:00 - 23:00</div>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Home(){
  return (
    <main style={{flex:1}}>
      <Hero />
      
      {/* Chef Recommendations */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2>Les Recommandations</h2>
            <div className="section-subtitle">Nos plats signature rôtis au feu de bois</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <Link to="/menu" className="btn">Voir le Menu Complet →</Link>
          </div>
        </div>
        <MenuPreview />
      </section>

      {/* Testimonials with 2-Row Carousel */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2>Avis de Nos Clients</h2>
            <div className="section-subtitle">Expériences inoubliables chez Coq Magic</div>
          </div>
        </div>
        <div style={{marginTop:48}}>
          {[{row:1,dir:'Left'},{row:2,dir:'Right'}].map(r=>{
            const allReviews = [
              {author:'Fatima Al-Omrani',role:'Rabat, Maroc',text:'"Les grillades au feu de bois sont exceptionnelles. Le poulet rôti est succulent et le service est parfait. Coq Magic est mon restaurant préféré!"'},
              {author:'Mohammed Al-Kharazi',role:'Salé, Maroc',text:'"La qualité de la viande et la cuisson traditionnelle au feu de bois sont incomparables. Un véritable joyau culinaire marocain."'},
              {author:'Amina & Hassan',role:'Rabat, Maroc',text:'"Coq Magic a rendu notre mariage mémorable. Le méchoui était délicieux et l\'ambiance était parfaite. Merci beaucoup!"'},
              {author:'Yousuf Al-Bahri',role:'Hay Riad, Maroc',text:'"Un restaurant authentique où la tradition marocaine rencontre l\'excellence culinaire. À recommander absolument!"'},
              {author:'Zahra Bennani',role:'Agdal, Maroc',text:'"Ambiance chaleureuse, service attentif, et une cuisine incomparable. Je reviendrai à chaque visite à Rabat!"'},
              {author:'Karim El-Idrissi',role:'Salé, Maroc',text:'"La spécialité du méchoui est absolument délicieuse. Meilleur restaurant de grillades au feu de bois!"'},
              {author:'Leila Mansouri',role:'Rabat, Maroc',text:'"Expérience gastronomique exceptionnelle. Le personnel très professionnel et les plats savoureux!"'},
              {author:'Hassan Al-Kharazi',role:'Rabat, Maroc',text:'"Service impeccable, ambiance généreuse, et les grillades sont toujours cuites à la perfection. Bravo!"'},
              {author:'Nadia El-Bachir',role:'Salé, Maroc',text:'"Chaque visite est une nouvelle expérience culinaire. Les portions sont généreuses et le prix est très juste."'},
              {author:'Rachid Ben Ali',role:'Hay Riad, Maroc',text:'"La meilleure adresse pour les grillades au feu de bois. Je recommande vivement à tous mes amis!"'},
              {author:'Souad Bennani',role:'Agdal, Maroc',text:'"Atmosphère conviviale et nourriture délicieuse. Impossible de trouver meilleur ailleurs dans la région!"'},
              {author:'Mohamed Tahir',role:'Rabat, Maroc',text:'"Qualité exceptionnelle depuis le début. Les grillades sont toujours fraîches et savoureuses comme jamais!"'},
              {author:'Lina Darif',role:'Salé, Maroc',text:'"Un endroit magnifique pour célébrer les occasions spéciales. Merci pour cette belle expérience!"'},
              {author:'Abdelkrim Saidi',role:'Hay Riad, Maroc',text:'"Les meilleures grillades que j\'ai jamais mangées. L\'équipe est toujours accueillante et professionnelle!"'},
              {author:'Samira Medel',role:'Agdal, Maroc',text:'"Coq Magic est devenu mon restaurant préféré. Je viens presque chaque semaine avec ma famille!"'},
              {author:'Youssef Bennani',role:'Rabat, Maroc',text:'"Le menu est fantastique et les prix sont très compétitifs. Continuez avec ce bon travail!"'},
              {author:'Aïcha El-Omari',role:'Salé, Maroc',text:'"J\'ai apprécié chaque moment passé chez Coq Magic. La nourriture et le service sont impeccables!"'},
              {author:'Omar Hassan',role:'Hay Riad, Maroc',text:'"Destination incontournable pour les amateurs de grillades. Je recommande sans hésiter!"'}
            ];
            return (
              <div key={r.row} style={{position:'relative',overflow:'hidden',marginBottom:40,height:'280px'}}>
                <div style={{display:'flex',animation:`carouselScroll${r.dir} 120s linear infinite`,gap:40,width:'fit-content'}}>
                  {allReviews.concat(allReviews).concat(allReviews).map((t,i)=>(
                    <div key={i} style={{flex:'0 0 380px',background:'linear-gradient(135deg,rgba(220,20,20,0.15),rgba(230,57,70,0.1))',padding:'28px 24px',borderRadius:'12px',border:'2px solid rgba(220,20,20,0.2)',boxShadow:'0 8px 24px rgba(220,20,20,0.15)',backdropFilter:'blur(10px)',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
                      <div>
                        <div style={{color:'var(--accent)',fontSize:'14px',marginBottom:12}}>★★★★★</div>
                        <div style={{color:'rgba(255,255,255,0.85)',fontSize:'14px',lineHeight:1.5}}>{t.text}</div>
                      </div>
                      <div style={{borderTop:'1px solid rgba(220,20,20,0.2)',paddingTop:14,marginTop:16}}>
                        <div style={{fontWeight:700,color:'var(--accent)',fontSize:'14px'}}>{t.author}</div>
                        <div style={{color:'var(--muted)',fontSize:'12px'}}>{t.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Locations with Embedded Maps */}
      <section className="container">
        <div className="section-title">
          <div>
            <h2>Nos Localisations</h2>
            <div className="section-subtitle">Visitez l'une de nos quatre adresses</div>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:40,marginTop:48}}>
          {[{name:'Hassan',addr:'Rabat',phone:'05 37 20 65 96',query:'Coq Magic Hassan Rabat Morocco',id:'hassan'},
            {name:'Agdal',addr:'Rabat',phone:'053777 77 78',query:'Coq Magic Agdal Rabat Morocco',id:'agdal'},
            {name:'Hay Riad',addr:'Rabat',phone:'05 37 56 39 06',query:'Coq Magic Hay Riad Rabat Morocco',id:'hayriad'},
            {name:'Hay Salam',addr:'Salé',phone:'05 37 80 11 00',query:'Coq Magic Hay Salam Sale Morocco',id:'sale'}
          ].map(loc=>(
            <div key={loc.id} style={{background:'var(--card)',border:'2px solid rgba(220,20,20,0.2)',borderRadius:'12px',overflow:'hidden',boxShadow:'0 8px 24px rgba(220,20,20,0.15)'}}>

              <iframe width="100%" height="240" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0" src={`https://maps.google.com/maps?q=${encodeURIComponent(loc.query)}&hl=fr&z=16&output=embed`} style={{border:'none'}} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`Map of ${loc.name}`}></iframe>
              <div style={{padding:'20px 24px'}}>
                <h3 style={{color:'var(--accent)',fontSize:'18px',fontWeight:900,marginBottom:8}}>{loc.name}</h3>
                <p style={{color:'var(--muted)',fontSize:'14px',marginBottom:12,lineHeight:1.6}}>{loc.addr}</p>
                <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--accent)',fontSize:'14px',fontWeight:700}}>
                  <IconPhone/>
                  {loc.phone}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function MenuPreview(){
  const items = SAMPLE_MENU.slice(0,6);
  return (
    <div className="menu-grid" style={{marginTop:18}}>
      {items.map(it=> <ProductCard key={it.id} item={it} />)}
    </div>
  )
}

function ProductCard({item}){
  const navigate = useNavigate();
  return (
    <div className="card">
      <div className="thumb"><img src={item.img} alt={item.title} /></div>
      <h3>{item.title}</h3>
      <div className="card-desc">{item.desc}</div>
      <div className="price">{item.price} DH</div>
      <div className="actions">
        <button className="btn" onClick={()=>navigate('/product/'+item.id)}>View Details</button>
        <AddToCartButton item={item} small/>
      </div>
    </div>
  )
}

function AddToCartButton({item, small}){
  const [cart,setCart] = useLocalCart();
  const [isAdding, setIsAdding] = useState(false);
  const add = ()=>{
    if(isAdding) return;
    setIsAdding(true);
    const exists = cart.find(i=>i.id===item.id);
    const next = exists? cart.map(i=> i.id===item.id? {...i,qty:i.qty+1}:i) : [...cart,{id:item.id,title:item.title,price:item.price,qty:1}];
    setCart(next);
    setTimeout(() => setIsAdding(false), 1500);
  }
  return (
    <button className={small? 'btn':'btn primary'} onClick={add} disabled={isAdding} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,opacity:isAdding?0.6:1}}>
      <IconCart/>
      {isAdding? '✓ Ajouté' : (small? '+': 'Ajouter aux Panier')}
    </button>
  )
}

function useLocalCart(){ return useLocalState('coq_cart', []); }

function MenuPage(){
  const [query,setQuery] = useState('');
  const [cat,setCat] = useState('all');
  const items = useMemo(()=>SAMPLE_MENU.filter(i=> (cat==='all' || i.cat===cat) && (i.title.toLowerCase().includes(query.toLowerCase())||i.desc.toLowerCase().includes(query.toLowerCase()))),[query,cat]);
  
  const categories = [
    {id:'all',label:'Tous les Plats',icon:'all'},
    {id:'poulets',label:'Poulets Rôtis',icon:'poulets'},
    {id:'coquelets',label:'Coquelets',icon:'coquelets'},
    {id:'mechouis',label:'Méchouis',icon:'mechouis'},
    {id:'grillades',label:'Grillades',icon:'grillades'},
    {id:'salades',label:'Salades',icon:'salades'},
    {id:'boissons',label:'Boissons',icon:'boissons'},
    {id:'jus',label:'Jus Frais',icon:'jus'}
  ];
  
  return (
    <div style={{paddingTop:24}}>
      <div className="container">
        <div className="section-title">
          <div>
            <h2>Notre Menu</h2>
            <div className="section-subtitle">Découvrez notre sélection de grillades au feu de bois</div>
          </div>
        </div>
        
        {/* Search Bar */}
        <div style={{background:'linear-gradient(135deg,rgba(220,20,20,0.08),rgba(220,20,20,0.04))',border:'2px solid rgba(220,20,20,0.15)',borderRadius:'18px',padding:'32px',marginBottom:'40px'}}>
          <div style={{display:'flex',alignItems:'center',gap:12,background:'var(--card)',border:'2px solid var(--border)',borderRadius:'14px',padding:'14px 18px',transition:'all 0.3s'}}>
            <IconSearch/>
            <input 
              placeholder="Rechercher un plat..." 
              value={query} 
              onChange={e=>setQuery(e.target.value)} 
              style={{flex:1,background:'transparent',border:'none',outline:'none',color:'var(--text)',fontSize:'15px',fontWeight:500}} 
            />
            {query && (
              <button 
                onClick={()=>setQuery('')} 
                style={{background:'transparent',border:'none',color:'var(--muted)',cursor:'pointer',padding:'4px 8px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'18px',transition:'all 0.3s'}}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        
        {/* Filter Categories */}
        <div style={{marginBottom:'40px'}}>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:'16px'}}>
            <IconFilter/>
            <label style={{color:'var(--text)',fontWeight:700,fontSize:'14px',textTransform:'uppercase',letterSpacing:'1px'}}>Filtrer par Catégorie</label>
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                style={{
                  padding:'12px 20px',
                  borderRadius:'12px',
                  border:'2px solid',
                  background: cat === c.id ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : 'var(--card)',
                  color: cat === c.id ? '#ffffff' : 'var(--text)',
                  borderColor: cat === c.id ? 'transparent' : 'var(--border)',
                  fontWeight:700,
                  fontSize:'14px',
                  cursor:'pointer',
                  transition:'all 0.3s',
                  boxShadow: cat === c.id ? '0 4px 15px rgba(220,20,20,0.3)' : 'none',
                  textTransform:'capitalize'
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Results Info */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'28px',padding:'0 8px'}}>
          <div style={{fontWeight:700,color:'var(--text)',fontSize:'15px'}}>
            <span style={{background:'linear-gradient(135deg,var(--accent),var(--accent2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',fontWeight:900}}>{items.length}</span>
            <span style={{color:'var(--muted)',marginLeft:'8px'}}>{items.length===1?'plat':'plats'} trouvé(s)</span>
          </div>
          {(query || cat !== 'all') && (
            <button 
              onClick={()=>{setQuery('');setCat('all')}} 
              style={{background:'transparent',border:'none',color:'var(--accent)',cursor:'pointer',fontWeight:700,padding:'6px 12px',borderRadius:'8px',transition:'all 0.3s',fontSize:'14px'}}
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
        
        {/* Menu Grid */}
        <div className="menu-grid">
          {items.map(it=> <ProductCard key={it.id} item={it} />)}
        </div>
        
        {/* Empty State */}
        {items.length===0 && (
          <div style={{textAlign:'center',padding:'80px 20px',color:'var(--muted)'}}>
            <div style={{fontSize:'64px',marginBottom:'16px'}}>🍽️</div>
            <h3 style={{color:'var(--text)',marginBottom:'8px',fontSize:'24px'}}>Aucun plat trouvé</h3>
            <p style={{marginBottom:'24px',fontSize:'16px'}}>Essayez d\'ajuster vos filtres de recherche</p>
            <button onClick={()=>{setQuery('');setCat('all')}} className="btn primary">Réinitialiser les filtres</button>
          </div>
        )}
      </div>
    </div>
  )
}

function ProductPage(){
  const {id} = useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const item = SAMPLE_MENU.find(x=>String(x.id)===id) || {title:'Non trouvé',desc:'',price:0,img:'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900&auto=format&fit=crop'};
  const [cart,setCart] = useLocalCart();
  const [qty,setQty] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const add = ()=>{ 
    const exists=cart.find(i=>i.id===item.id); 
    const next = exists? cart.map(i=> i.id===item.id? {...i,qty:i.qty+qty}:i) : [...cart,{id:item.id,title:item.title,price:item.price,qty}]; 
    setCart(next); 
    setShowModal(true);
    setTimeout(() => setShowModal(false), 2500);
  }
  return (
    <div className="container" style={{paddingTop:40}}>
      <Link to="/menu" style={{color:'var(--accent)',textDecoration:'none',marginBottom:'24px',display:'inline-flex',alignItems:'center',gap:8}}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        Retour au Menu
      </Link>
      <div className="product-page">
        <div><img src={item.img} alt={item.title} style={{borderRadius:'14px',boxShadow:'0 10px 40px rgba(220,20,20,0.2)',width:'100%',height:'auto'}} /></div>
        <div>
          <small style={{color:'var(--accent)',fontWeight:800,fontSize:'12px',letterSpacing:'1px',textTransform:'uppercase'}}>Spécialité</small>
          <h2 style={{color:'var(--text)',marginTop:'8px',marginBottom:'16px',fontSize:'32px'}}>{item.title}</h2>
          <p style={{color:'var(--muted)',fontSize:'16px',lineHeight:1.6,marginBottom:'24px'}}>{item.desc}</p>
          
          <div style={{background:'var(--luxury-dark)',border:'1px solid var(--border)',borderRadius:'12px',padding:'16px',marginBottom:'24px'}}>
            <div style={{fontSize:'12px',color:'var(--muted)',marginBottom:'6px',textTransform:'uppercase'}}>Prix unitaire</div>
            <div style={{fontWeight:900,color:'var(--accent)',fontSize:'36px'}}>{item.price} DH</div>
          </div>
          
          <div style={{marginBottom:'24px'}}>
            <label style={{display:'block',color:'var(--text)',fontWeight:700,marginBottom:'8px'}}>Quantité</label>
            <div style={{display:'flex',gap:12,alignItems:'center'}}>
              <button className="btn" onClick={()=>setQty(Math.max(1,qty-1))} style={{width:'44px',height:'44px',padding:0,display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
              <input type="number" value={qty} min={1} onChange={e=>setQty(parseInt(e.target.value||1))} style={{width:'80px',padding:'10px',borderRadius:'10px',border:'1px solid var(--border)',background:'var(--luxury-dark)',color:'var(--text)',textAlign:'center',fontWeight:700}} />
              <button className="btn" onClick={()=>setQty(qty+1)} style={{width:'44px',height:'44px',padding:0,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
            </div>
          </div>
          
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <button className="btn primary" onClick={add} style={{padding:'16px',fontSize:'16px',fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
              <IconCart/>
              Ajouter au Panier
            </button>
            <Link to="/cart" className="btn" style={{padding:'16px',fontSize:'16px',fontWeight:800,textAlign:'center',textDecoration:'none'}}>Voir le Panier</Link>
            <Link to="/menu" className="btn" style={{padding:'16px',fontSize:'16px',fontWeight:800,textAlign:'center',textDecoration:'none'}}>Retour au Menu</Link>
          </div>
        </div>
      </div>
      <Modal
        isOpen={showModal}
        title="✓ Ajouté au Panier"
        message={`${qty} × ${item.title} a été ajouté à votre panier.`}
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}

function CartPage(){
  const [cart,setCart] = useLocalCart();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [orderID, setOrderID] = useState('');
  const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const inc = id => setCart(cart.map(i=> i.id===id? {...i,qty:i.qty+1}:i));
  const dec = id => setCart(cart.flatMap(i=> i.id===id? (i.qty-1>0? [{...i,qty:i.qty-1}]:[]): [i]));
  const remove = id => setCart(cart.filter(i=>i.id!==id));
  const checkout = ()=>{
    if(cart.length===0){ alert('Cart empty'); return }
    const name = prompt('Name for order'); if(!name) return; const phone = prompt('Contact phone'); if(!phone) return;
    const orders = JSON.parse(localStorage.getItem('coq_orders')||'[]');
    const order = {id:uid('ORD'),name,phone,items:cart,total,created:new Date().toISOString()};
    orders.push(order); localStorage.setItem('coq_orders', JSON.stringify(orders)); 
    setOrderID(order.id);
    setCart([]);
    setShowModal(true);
    setTimeout(() => {
      setShowModal(false);
      navigate('/');
    }, 3500);
  }
  return (
    <div className="container" style={{paddingTop:40}}>
      <h2 style={{marginBottom:32,color:'var(--text)'}}>Panier</h2>
      <div style={{display:'grid',gridTemplateColumns:'1fr 380px',gap:32}}>
        <div>
          {cart.length===0? (
            <div style={{textAlign:'center',padding:'60px 20px',background:'var(--card)',borderRadius:'14px',border:'1px solid var(--border)'}}>
              <div style={{fontSize:'64px',marginBottom:'16px'}}>🛒</div>
              <h3 style={{color:'var(--text)',marginBottom:'8px'}}>Votre panier est vide</h3>
              <p style={{color:'var(--muted)',marginBottom:'24px'}}>Explorez notre menu et ajoutez vos plats préférés</p>
              <Link to="/menu" className="btn primary">Voir le Menu</Link>
            </div>
          ) : (
            <div style={{display:'grid',gap:14}}>
              {cart.map(ci=> (
                <div key={ci.id} style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:'12px',padding:'16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div style={{flex:1}}>
                    <strong style={{color:'var(--text)',fontSize:'16px',display:'block',marginBottom:'6px'}}>{ci.title}</strong>
                    <div style={{color:'var(--muted)',fontSize:'14px'}}>{ci.price} DH × <strong>{ci.qty}</strong> = <strong style={{color:'var(--accent)'}}>{(ci.price*ci.qty).toLocaleString()}</strong> DH</div>
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="btn" onClick={()=>dec(ci.id)} style={{width:'36px',height:'36px',padding:0,display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
                    <button className="btn" onClick={()=>inc(ci.id)} style={{width:'36px',height:'36px',padding:0,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
                    <button className="btn" onClick={()=>remove(ci.id)} style={{width:'36px',height:'36px',padding:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(220,100,100,0.1)',color:'#d64545',borderColor:'rgba(220,100,100,0.2)'}}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div style={{height:'fit-content'}}>
          <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:'14px',padding:'24px'}}>
            <h3 style={{margin:'0 0 24px',color:'var(--text)'}}>Résumé de la Commande</h3>
            
            {cart.length>0 && (
              <>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',paddingBottom:'12px',borderBottom:'1px solid var(--border)'}}>
                  <span style={{color:'var(--muted)'}}>Sous-total</span>
                  <span style={{color:'var(--text)',fontWeight:600}}>{total.toLocaleString()} DH</span>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',paddingBottom:'12px',borderBottom:'1px solid var(--border)'}}>
                  <span style={{color:'var(--muted)'}}>Taxes (10%)</span>
                  <span style={{color:'var(--text)',fontWeight:600}}>{Math.round(total*0.1).toLocaleString()} DH</span>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:'24px',fontSize:'18px'}}>
                  <span style={{color:'var(--accent)',fontWeight:900}}>Total</span>
                  <span style={{color:'var(--accent)',fontWeight:900}}>{Math.round(total*1.1).toLocaleString()} DH</span>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:10}}>
                  <button className="btn primary" onClick={checkout} style={{width:'100%',padding:'14px'}}>Procéder au Paiement</button>
                  <Link to="/menu" className="btn" style={{width:'100%',padding:'14px',textAlign:'center',textDecoration:'none'}}>Continuer les Achats</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      <Modal
        isOpen={showModal}
        title="✓ Commande Confirmée"
        message={`Votre commande a été confirmée! ID Commande: ${orderID}. Nous préparons votre repas. Redirection...`}
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}

function ReservePage(){
  const [reservations,setReservations] = useLocalState('coq_reservations', []);
  const [form,setForm] = useState({name:'',phone:'',date:'',time:'',guests:'2',notes:''});
  const [showModal, setShowModal] = useState(false);
  const submit = e =>{ 
    e.preventDefault(); 
    if(!form.name||!form.phone||!form.date||!form.time){ 
      alert('Please fill all required fields'); 
      return 
    } 
    setReservations([...reservations, {...form, id:uid('RES'), created:new Date().toISOString()}]); 
    setShowModal(true);
    setForm({name:'',phone:'',date:'',time:'',guests:'2',notes:''}); 
  }
  return (
    <div className="container">
      <div className="section-title"><div><h2>Réserver une Table</h2><div style={{color:'var(--muted)'}}>Réservez votre expérience culinaire parfaite</div></div></div>
      <form className="form" onSubmit={submit} style={{maxWidth:640,marginTop:12}}>
        <input placeholder="Nom complet" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
        <input placeholder="Téléphone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required />
        <div style={{display:'flex',gap:8}}>
          <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required />
          <input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required />
        </div>
        <select value={form.guests} onChange={e=>setForm({...form,guests:e.target.value})}>
          <option>1 Personne</option><option>2 Personnes</option><option>3 Personnes</option><option>4 Personnes</option><option>5 Personnes</option><option>6+ Personnes</option>
        </select>
        <textarea placeholder="Demandes spéciales ou notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={3}></textarea>
        <div style={{display:'flex',gap:8}}>
          <button className="btn primary" type="submit">Confirmer la Réservation</button>
        </div>
      </form>

      <div style={{marginTop:18}}>
        <h3 style={{color:'var(--text)'}}>Vos Réservations</h3>
        {reservations.length===0? <div style={{color:'var(--muted)'}}>Aucune réservation pour le moment.</div> : reservations.slice().reverse().map(r=> (
          <div key={r.id} className="card" style={{marginTop:8}}>
            <strong style={{color:'var(--text)'}}>{r.name}</strong> — {r.date} à {r.time} ({r.guests} {r.guests === '1' ? 'Personne' : 'Personnes'})
            <div style={{color:'var(--muted)'}}>📞 {r.phone} • {r.notes}</div>
          </div>
        ))}
      </div>
      
      <Modal
        isOpen={showModal}
        title="✓ Réservation Confirmée"
        message={`Votre table pour ${form.guests} a été réservée pour ${form.date} à ${form.time}. Nous avons hâte de vous accueillir!`}
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}

function ContactPage(){
  const [messages,setMessages] = useLocalState('coq_messages', []);
  const [form,setForm] = useState({name:'',contact:'',msg:''});
  const [showModal, setShowModal] = useState(false);
  const submit = e=>{ 
    e.preventDefault(); 
    if(!form.name||!form.contact||!form.msg){ 
      alert('Please fill all fields'); 
      return 
    } 
    setMessages([...messages,{...form,id:uid('MSG'),created:new Date().toISOString()}]); 
    setShowModal(true);
    setForm({name:'',contact:'',msg:''}); 
  }
  return (
    <div className="container">
      <div className="section-title"><div><h2>Nous Contacter</h2><div style={{color:'var(--muted)'}}>Nous aimerions entendre parler de vous</div></div></div>
      <form onSubmit={submit} className="form" style={{maxWidth:640}}>
        <input placeholder="Nom complet" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
        <input placeholder="Email ou Téléphone" value={form.contact} onChange={e=>setForm({...form,contact:e.target.value})} required />
        <textarea placeholder="Votre message" value={form.msg} onChange={e=>setForm({...form,msg:e.target.value})} rows={5} required></textarea>
        <button className="btn primary" type="submit">Envoyer le Message</button>
      </form>

      <div style={{marginTop:18}}>
        <h3 style={{color:'var(--text)'}}>Messages</h3>
        {messages.length===0? <div style={{color:'var(--muted)'}}>Aucun message pour le moment.</div> : messages.slice().reverse().map(m=> (
          <div key={m.id} className="card" style={{marginTop:8}}><strong style={{color:'var(--text)'}}>{m.name}</strong> • {m.contact}<div style={{color:'var(--muted)',marginTop:8}}>{m.msg}</div></div>
        ))}
      </div>
      
      <Modal
        isOpen={showModal}
        title="✓ Message Envoyé"
        message="Merci de nous avoir contactés. Nous vous répondrons dès que possible!"
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}

function AccountPage(){
  const [isAdmin,setIsAdmin] = useState(false);
  const [pw,setPw] = useState('');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const orders = JSON.parse(localStorage.getItem('coq_orders')||'[]');
  const reservations = JSON.parse(localStorage.getItem('coq_reservations')||'[]');
  const messages = JSON.parse(localStorage.getItem('coq_messages')||'[]');
  
  const tryAuth = ()=>{ 
    if(pw==='adminpass'){ 
      setIsAdmin(true); 
      setShowLoginForm(false);
      setPw('');
      setShowModal(true);
      setTimeout(() => setShowModal(false), 2000);
    } else { 
      alert('Mot de passe incorrect. Essayez: adminpass');
      setPw('');
    } 
  }
  
  const logout = () => {
    setIsAdmin(false);
    setShowLoginForm(false);
    setPw('');
  }
  
  if(!isAdmin) {
    return (
      <div className="container" style={{paddingTop:40}}>
        <div className="section-title">
          <div>
            <h2>Mon Compte</h2>
            <div style={{color:'var(--muted)'}}>Connectez-vous pour accéder à votre compte et vos fonctionnalités</div>
          </div>
        </div>
        
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:60,alignItems:'start',marginTop:40}}>
          {/* User Account Section */}
          <div>
            <h3 style={{color:'var(--text)',marginBottom:20}}>Mon Compte</h3>
            <div className="form">
              <p style={{color:'var(--muted)',marginBottom:24}}>Connectez-vous pour voir vos commandes, réservations et paramètres personnalisés.</p>
              <div style={{padding:'24px',background:'var(--luxury-dark)',borderRadius:'12px',border:'1px solid var(--border)',marginBottom:24}}>
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
                  <div style={{width:'48px',height:'48px',borderRadius:'12px',background:'linear-gradient(135deg,var(--accent),var(--gold))',display:'flex',alignItems:'center',justifyContent:'center',color:'#ffffff',fontSize:'20px'}}>
                    👤
                  </div>
                  <div>
                    <p style={{margin:0,fontWeight:700,color:'var(--text)'}}>Guest User</p>
                    <p style={{margin:0,fontSize:'13px',color:'var(--muted)'}}>Not signed in</p>
                  </div>
                </div>
              </div>
              <button className="btn primary" style={{width:'100%',padding:'14px',opacity:0.6,cursor:'not-allowed'}} disabled>
                Sign In
              </button>
            </div>
          </div>
          
          {/* Admin Section */}
          <div>
            <h3 style={{color:'var(--text)',marginBottom:20}}>Portail Admin</h3>
            <div className="form">
              <p style={{color:'var(--muted)',marginBottom:24}}>Entrez vos identifiants d'administrateur pour accéder au tableau de bord.</p>
              {!showLoginForm ? (
                <button 
                  className="btn primary" 
                  style={{width:'100%',padding:'14px'}}
                  onClick={() => setShowLoginForm(true)}
                >
                  Connexion Admin
                </button>
              ) : (
                <>
                  <div style={{marginBottom:16}}>
                    <label style={{display:'block',color:'var(--text)',fontWeight:700,marginBottom:'8px'}}>Mot de passe Admin</label>
                    <input 
                      type="password"
                      placeholder="Entrez le mot de passe admin"
                      value={pw}
                      onChange={e=>setPw(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && tryAuth()}
                    />
                  </div>
                  <div style={{display:'flex',gap:10}}>
                    <button className="btn primary" style={{flex:1,padding:'12px'}} onClick={tryAuth}>
                      Connexion
                    </button>
                    <button className="btn" style={{flex:1,padding:'12px'}} onClick={() => {setShowLoginForm(false);setPw('')}}>
                      Annuler
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        <Modal
          isOpen={showModal}
          title="✓ Accès Admin Accordé"
          message="Bienvenue sur le tableau de bord admin. Vous avez accès à toutes les fonctionnalités de gestion."
          onClose={() => setShowModal(false)}
        />
      </div>
    )
  }
  
  // Admin Dashboard
  return (
    <div className="container" style={{paddingTop:40}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:40}}>
        <div>
          <h2 style={{margin:0,color:'var(--text)'}}>Tableau de Bord Admin</h2>
          <p style={{color:'var(--muted)',marginTop:8}}>Gérez les commandes, réservations et messages des clients</p>
        </div>
        <button className="btn" onClick={logout} style={{padding:'12px 24px'}}>
          Déconnexion
        </button>
      </div>
      
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:24,marginBottom:40}}>
        <div style={{background:'linear-gradient(135deg,rgba(220,20,20,0.1),rgba(220,20,20,0.05))',border:'2px solid rgba(220,20,20,0.2)',borderRadius:'16px',padding:'24px'}}>
          <p style={{color:'var(--muted)',fontSize:'13px',textTransform:'uppercase',letterSpacing:'1px',marginBottom:'8px'}}>Commandes Totales</p>
          <p style={{fontSize:'36px',fontWeight:900,color:'var(--accent)',margin:0}}>{orders.length}</p>
        </div>
        <div style={{background:'linear-gradient(135deg,rgba(220,20,20,0.1),rgba(220,20,20,0.05))',border:'2px solid rgba(220,20,20,0.2)',borderRadius:'16px',padding:'24px'}}>
          <p style={{color:'var(--muted)',fontSize:'13px',textTransform:'uppercase',letterSpacing:'1px',marginBottom:'8px'}}>Réservations</p>
          <p style={{fontSize:'36px',fontWeight:900,color:'var(--accent)',margin:0}}>{reservations.length}</p>
        </div>
        <div style={{background:'linear-gradient(135deg,rgba(220,20,20,0.1),rgba(220,20,20,0.05))',border:'2px solid rgba(220,20,20,0.2)',borderRadius:'16px',padding:'24px'}}>
          <p style={{color:'var(--muted)',fontSize:'13px',textTransform:'uppercase',letterSpacing:'1px',marginBottom:'8px'}}>Messages</p>
          <p style={{fontSize:'36px',fontWeight:900,color:'var(--accent)',margin:0}}>{messages.length}</p>
        </div>
      </div>
      
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:40}}>
        <div>
          <h3 style={{color:'var(--text)',marginBottom:20}}>Commandes Récentes</h3>
          {orders.length===0? (
            <div style={{color:'var(--muted)',padding:'20px',background:'var(--card)',borderRadius:'12px',textAlign:'center'}}>
              Aucune commande pour le moment
            </div>
          ) : (
            orders.slice(-5).reverse().map(o=> (
              <div key={o.id} className="card" style={{marginBottom:12}}>
                <strong style={{color:'var(--accent)',display:'block',marginBottom:6}}>{o.id}</strong>
                <div style={{fontSize:'14px',fontWeight:600,color:'var(--text)',marginBottom:6}}>{o.name}</div>
                <div style={{fontSize:'13px',color:'var(--muted)',marginBottom:6}}>{o.phone}</div>
                <div style={{fontSize:'13px',color:'var(--accent)',fontWeight:700}}>{o.total} DH</div>
                <div style={{fontSize:'12px',color:'var(--muted)',marginTop:8}}>{new Date(o.created).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
        
        <div>
          <h3 style={{color:'var(--text)',marginBottom:20}}>Réservations Récentes</h3>
          {reservations.length===0? (
            <div style={{color:'var(--muted)',padding:'20px',background:'var(--card)',borderRadius:'12px',textAlign:'center'}}>
              Aucune réservation pour le moment
            </div>
          ) : (
            reservations.slice(-5).reverse().map(r=> (
              <div key={r.id} className="card" style={{marginBottom:12}}>
                <strong style={{color:'var(--text)'}}>{r.name}</strong>
                <div style={{fontSize:'13px',color:'var(--muted)',marginTop:6}}>{r.date} à {r.time}</div>
                <div style={{fontSize:'13px',color:'var(--accent)',fontWeight:700,marginTop:6}}>{r.guests} {r.guests === '1' ? 'Personne' : 'Personnes'}</div>
                <div style={{fontSize:'13px',color:'var(--muted)',marginTop:4}}>{r.phone}</div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div style={{marginTop:40}}>
        <h3 style={{color:'var(--text)',marginBottom:20}}>Messages des Clients</h3>
        {messages.length===0? (
          <div style={{color:'var(--muted)',padding:'20px',background:'var(--card)',borderRadius:'12px',textAlign:'center'}}>
            Aucun message pour le moment
          </div>
        ) : (
          messages.slice().reverse().map(m=> (
            <div key={m.id} className="card" style={{marginBottom:12}}>
              <strong style={{color:'var(--text)'}}>{m.name}</strong>
              <div style={{fontSize:'13px',color:'var(--muted)',marginTop:4}}>{m.contact}</div>
              <div style={{fontSize:'14px',color:'var(--text)',marginTop:8,fontWeight:500}}>{m.msg}</div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ---------- Main App ----------
export default function App(){
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<><HeaderWrapper /><Home /><Footer /></>} />
          <Route path="/menu" element={<><HeaderWrapper /><MenuPage /><Footer /></>} />
          <Route path="/product/:id" element={<><HeaderWrapper /><ProductPage /><Footer /></>} />
          <Route path="/cart" element={<><HeaderWrapper /><CartPage /><Footer /></>} />
          <Route path="/reserve" element={<><HeaderWrapper /><ReservePage /><Footer /></>} />
          <Route path="/contact" element={<><HeaderWrapper /><ContactPage /><Footer /></>} />
          <Route path="/account" element={<><HeaderWrapper /><AccountPage /><Footer /></>} />
          <Route path="*" element={<><HeaderWrapper /><div className="container"><h2>404 - Page Not Found</h2></div><Footer /></>} />
        </Routes>
      </div>
    </Router>
  )
}

function HeaderWrapper(){ const [cart] = useLocalState('coq_cart', []); return <Header cartCount={cart.reduce((s,i)=>s+i.qty,0)} /> }
