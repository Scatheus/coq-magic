/*
  AccountPage - User account page for Coq Magic
  Based on restaurant industry best practices (Glovo, Uber Eats style)
*/

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { getOrdersByCustomerPhone, getOrdersByUserId, isSupabaseConfigured } from './supabaseClient';

// SVG Icons
function IconUser() {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
}


function IconPhone() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
}

function IconOrder() {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>;
}

function IconLogout() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
}

function IconSettings() {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
}

function IconDashboard() {
    return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
}

// Inject CSS
const INJECT_CSS = `
.account-page{min-height:calc(100vh - 200px);padding:40px 24px}
.account-container{max-width:800px;margin:0 auto}
.account-header{text-align:center;margin-bottom:40px}
.account-avatar{width:100px;height:100px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--gold));display:flex;align-items:center;justify-content:center;margin:0 auto 20px;box-shadow:0 10px 30px rgba(220,20,20,0.2)}
.account-avatar svg{width:48px;height:48px;stroke:#fff}
.account-name{font-size:28px;font-weight:800;color:var(--text);margin:0 0 8px}
.account-email{color:var(--muted);font-size:15px;margin:0}
.account-role{display:inline-block;padding:6px 16px;background:rgba(220,20,20,0.1);color:var(--accent);border-radius:20px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-top:12px}
.account-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:32px}
.account-card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:24px;text-align:center;transition:all 0.3s;cursor:pointer;text-decoration:none}
.account-card:hover{transform:translateY(-4px);border-color:var(--accent);box-shadow:0 10px 30px rgba(0,0,0,0.1)}
.account-card svg{width:32px;height:32px;color:var(--accent);margin-bottom:12px}
.account-card h3{color:var(--text);font-size:16px;font-weight:700;margin:0 0 4px}
.account-card p{color:var(--muted);font-size:13px;margin:0}
.account-section{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:24px}
.account-section h2{color:var(--text);font-size:18px;font-weight:700;margin:0 0 20px;display:flex;align-items:center;gap:12px}
.account-section h2 svg{color:var(--accent)}
.account-btn{width:100%;padding:14px;border-radius:12px;border:2px solid var(--border);background:var(--card);color:var(--text);font-size:15px;font-weight:600;cursor:pointer;transition:all 0.3s;display:flex;align-items:center;justify-content:center;gap:10px}
.account-btn:hover{border-color:var(--accent);background:var(--luxury-dark)}
.account-btn.danger{border-color:rgba(239,68,68,0.3);color:#ef4444}
.account-btn.danger:hover{background:rgba(239,68,68,0.1);border-color:#ef4444}
.orders-empty{text-align:center;padding:40px 20px;color:var(--muted)}
.order-item{padding:16px;background:var(--luxury-dark);border-radius:12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:16px}
.order-item-info h4{color:var(--text);font-size:15px;margin:0 0 4px}
.order-item-info p{color:var(--muted);font-size:13px;margin:0}
.order-item-total{font-weight:800;color:var(--accent);font-size:16px;white-space:nowrap}
.order-status{display:inline-block;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;text-transform:uppercase}
.order-status.pending{background:rgba(251,191,36,0.1);color:#fbbf24}
.order-status.confirmed{background:rgba(34,197,94,0.1);color:#22c55e}
.order-status.delivered{background:rgba(59,130,246,0.1);color:#3b82f6}
.guest-prompt{text-align:center;padding:60px 24px;max-width:400px;margin:0 auto}
.guest-prompt h2{color:var(--text);margin-bottom:16px}
.guest-prompt p{color:var(--muted);margin-bottom:24px;line-height:1.6}
@media(max-width:600px){
  .account-grid{grid-template-columns:1fr}
  .order-item{flex-direction:column;align-items:flex-start}
}
`;

export default function AccountPage() {
    const navigate = useNavigate();
    const { user, profile, signOut, loading, hasRole } = useAuth();
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    // Load orders: by user_id (logged-in), then by profile phone, then localStorage fallback
    useEffect(() => {
        let cancelled = false;
        setOrdersLoading(true);
        async function load() {
            try {
                if (user?.id && isSupabaseConfigured()) {
                    const res = await getOrdersByUserId(user.id);
                    if (!cancelled && res.success) {
                        setOrders(res.orders || []);
                        return;
                    }
                }
                if (profile?.phone && isSupabaseConfigured()) {
                    const res = await getOrdersByCustomerPhone(profile.phone);
                    if (!cancelled && res.success) {
                        setOrders(res.orders || []);
                        return;
                    }
                }
                const savedOrders = JSON.parse(localStorage.getItem('coq_orders') || '[]');
                if (!cancelled) setOrders(savedOrders.slice(-10).reverse());
            } finally {
                if (!cancelled) setOrdersLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [user?.id, profile?.phone]);

    // Inject styles
    useEffect(() => {
        if (!document.getElementById('account-styles')) {
            const style = document.createElement('style');
            style.id = 'account-styles';
            style.textContent = INJECT_CSS;
            document.head.appendChild(style);
        }
    }, []);

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    // Show loading
    if (loading) {
        return (
            <div className="account-page">
                <div className="account-container" style={{ textAlign: 'center', paddingTop: 100 }}>
                    <div style={{ color: 'var(--muted)' }}>Chargement...</div>
                </div>
            </div>
        );
    }

    // Not logged in - prompt to login
    if (!user) {
        return (
            <div className="account-page">
                <div className="guest-prompt">
                    <div className="account-avatar" style={{ width: 80, height: 80, background: 'var(--border)' }}>
                        <IconUser />
                    </div>
                    <h2>Bienvenue</h2>
                    <p>
                        Connectez-vous pour accéder à votre historique de commandes,
                        suivre vos livraisons et gérer vos préférences.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <Link to="/login" className="btn primary" style={{ padding: '14px 32px', textDecoration: 'none' }}>
                            Se connecter
                        </Link>
                        <Link to="/signup" className="btn" style={{ padding: '14px 32px', textDecoration: 'none' }}>
                            Créer un compte
                        </Link>
                    </div>
                    <Link to="/menu" style={{ display: 'block', marginTop: 24, color: 'var(--muted)', fontSize: 14, textDecoration: 'none' }}>
                        Continuer sans compte →
                    </Link>
                </div>
            </div>
        );
    }

    // Get display name
    const displayName = profile?.full_name || user.email?.split('@')[0] || 'Utilisateur';
    const isStaff = hasRole('equipier');

    const getRoleLabel = (role) => {
        const labels = { admin: 'Administrateur', manager: 'Gérant', equipier: 'Équipier', client: 'Client' };
        return labels[role] || 'Client';
    };

    const getStatusClass = (status) => {
        if (status === 'delivered' || status === 'completed') return 'delivered';
        if (status === 'confirmed' || status === 'preparing') return 'confirmed';
        return 'pending';
    };

    const getStatusLabel = (status) => {
        const labels = {
            pending: 'En attente',
            confirmed: 'Confirmée',
            preparing: 'En préparation',
            ready: 'Prête',
            delivered: 'Livrée',
            completed: 'Terminée',
            cancelled: 'Annulée'
        };
        return labels[status] || status;
    };

    return (
        <div className="account-page">
            <div className="account-container">
                {/* Profile Header */}
                <div className="account-header">
                    <div className="account-avatar">
                        <IconUser />
                    </div>
                    <h1 className="account-name">{displayName}</h1>
                    <p className="account-email">{user.email}</p>
                    {profile?.role && (
                        <span className="account-role">{getRoleLabel(profile.role)}</span>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="account-grid">
                    <Link to="/menu" className="account-card">
                        <IconOrder />
                        <h3>Commander</h3>
                        <p>Voir le menu</p>
                    </Link>

                    {isStaff && (
                        <Link to="/admin" className="account-card">
                            <IconDashboard />
                            <h3>Dashboard</h3>
                            <p>Gérer les commandes</p>
                        </Link>
                    )}

                    <Link to="/contact" className="account-card">
                        <IconPhone />
                        <h3>Contact</h3>
                        <p>Nous contacter</p>
                    </Link>
                </div>

                {/* Order History */}
                <div className="account-section">
                    <h2><IconOrder /> Mes Commandes Récentes</h2>
                    {ordersLoading ? (
                        <div className="orders-empty">
                            <p>Chargement des commandes...</p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="orders-empty">
                            <p>Aucune commande pour le moment</p>
                            <Link to="/menu" className="btn primary" style={{ marginTop: 16, display: 'inline-block', textDecoration: 'none', padding: '12px 24px' }}>
                                Passer ma première commande
                            </Link>
                        </div>
                    ) : (
                        orders.map((order, idx) => (
                            <div key={order.id || idx} className="order-item">
                                <div className="order-item-info">
                                    <h4>{order.order_number || order.id || `Commande #${idx + 1}`}</h4>
                                    <p>
                                        {order.items?.length || 0} article{(order.items?.length || 0) > 1 ? 's' : ''} •
                                        {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : order.created ? new Date(order.created).toLocaleDateString('fr-FR') : 'Date inconnue'}
                                    </p>
                                    <span className={`order-status ${getStatusClass(order.status)}`}>
                                        {getStatusLabel(order.status || 'pending')}
                                    </span>
                                </div>
                                <div className="order-item-total">{order.total || 0} DH</div>
                            </div>
                        ))
                    )}
                </div>

                {/* Account Actions */}
                <div className="account-section">
                    <h2><IconSettings /> Paramètres</h2>
                    <button onClick={handleSignOut} className="account-btn danger">
                        <IconLogout />
                        Se déconnecter
                    </button>
                </div>
            </div>
        </div>
    );
}
