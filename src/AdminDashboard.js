/*
  Admin Dashboard for Coq Magic
  Manage orders, view statistics, blacklist customers
*/

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    getOrders,
    updateOrderStatus,
    setCustomerBlacklist,
    subscribeToOrders,
    isSupabaseConfigured
} from './supabaseClient';

// Icons
function IconRefresh() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>;
}

function IconCheck() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>;
}

function IconX() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
}

function IconPhone() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
}

function IconLocation() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>;
}

function IconBan() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>;
}

function IconClock() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
}

// Order status configuration
const STATUS_CONFIG = {
    pending: { label: 'En attente', color: '#f59e0b', next: 'confirmed' },
    confirmed: { label: 'Confirmé', color: '#3b82f6', next: 'preparing' },
    preparing: { label: 'En préparation', color: '#8b5cf6', next: 'ready' },
    ready: { label: 'Prêt', color: '#06b6d4', next: 'delivering' },
    delivering: { label: 'En livraison', color: '#10b981', next: 'delivered' },
    delivered: { label: 'Livré', color: '#22c55e', next: null },
    cancelled: { label: 'Annulé', color: '#ef4444', next: null }
};

// Format date/time
// eslint-disable-next-line no-unused-vars
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Time ago
function timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Il y a ${diffDays} jour(s)`;
}

// Order Card Component
function OrderCard({ order, onStatusChange, onBlacklist }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;

    const handleAdvanceStatus = async () => {
        if (statusConfig.next) {
            await onStatusChange(order.id, statusConfig.next);
        }
    };

    const handleCancel = async () => {
        if (window.confirm('Êtes-vous sûr de vouloir annuler cette commande?')) {
            await onStatusChange(order.id, 'cancelled');
        }
    };

    const handleBlacklist = async () => {
        if (window.confirm(`Blacklister le numéro ${order.customer_phone}? Ce client ne pourra plus commander.`)) {
            await onBlacklist(order.customer_phone, true);
        }
    };

    return (
        <div style={{
            background: 'var(--card)',
            border: `2px solid ${order.status === 'pending' ? statusConfig.color : 'var(--border)'}`,
            borderRadius: 16,
            overflow: 'hidden',
            transition: 'all 0.3s',
            animation: order.status === 'pending' ? 'pulse 2s infinite' : 'none'
        }}>
            {/* Header */}
            <div
                style={{
                    padding: 16,
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <span style={{
                            background: statusConfig.color,
                            color: '#fff',
                            padding: '4px 12px',
                            borderRadius: 20,
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: 'uppercase'
                        }}>
                            {statusConfig.label}
                        </span>
                        <span style={{ color: 'var(--accent)', fontWeight: 900, fontSize: 14 }}>
                            #{order.order_number}
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ color: 'var(--text)', fontWeight: 700 }}>{order.customer_name}</span>
                        <span style={{ color: 'var(--muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <IconClock /> {timeAgo(order.created_at)}
                        </span>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--accent)', fontWeight: 900, fontSize: 20 }}>
                        {order.total} DH
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                        {order.items?.length || 0} article(s)
                    </div>
                </div>
            </div>

            {/* Expanded Details */}
            {isExpanded && (
                <div style={{ borderTop: '1px solid var(--border)', padding: 16 }}>
                    {/* Customer Info */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 16,
                        marginBottom: 16
                    }}>
                        <div style={{
                            background: 'var(--luxury-dark)',
                            padding: 12,
                            borderRadius: 10
                        }}>
                            <div style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>
                                Client
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <IconPhone />
                                <a href={`tel:${order.customer_phone}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
                                    {order.customer_phone}
                                </a>
                            </div>
                        </div>
                        <div style={{
                            background: 'var(--luxury-dark)',
                            padding: 12,
                            borderRadius: 10
                        }}>
                            <div style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>
                                Zone
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}>
                                <IconLocation />
                                {order.delivery_zone || 'N/A'}
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div style={{
                        background: 'var(--luxury-dark)',
                        padding: 12,
                        borderRadius: 10,
                        marginBottom: 16
                    }}>
                        <div style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>
                            Adresse de livraison
                        </div>
                        <div style={{ color: 'var(--text)', fontSize: 14 }}>
                            {order.delivery_address}
                        </div>
                    </div>

                    {/* Items */}
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', marginBottom: 8 }}>
                            Articles commandés
                        </div>
                        {order.items?.map((item, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '8px 0',
                                borderBottom: idx < order.items.length - 1 ? '1px solid var(--border)' : 'none'
                            }}>
                                <span style={{ color: 'var(--text)' }}>
                                    {item.qty}× {item.title}
                                </span>
                                <span style={{ color: 'var(--muted)' }}>
                                    {item.price * item.qty} DH
                                </span>
                            </div>
                        ))}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            paddingTop: 12,
                            marginTop: 8,
                            borderTop: '2px solid var(--border)'
                        }}>
                            <span style={{ color: 'var(--text)', fontWeight: 700 }}>Total</span>
                            <span style={{ color: 'var(--accent)', fontWeight: 900 }}>{order.total} DH</span>
                        </div>
                    </div>

                    {/* Notes */}
                    {order.notes && (
                        <div style={{
                            background: 'rgba(245, 158, 11, 0.1)',
                            border: '1px solid rgba(245, 158, 11, 0.3)',
                            padding: 12,
                            borderRadius: 10,
                            marginBottom: 16
                        }}>
                            <div style={{ color: '#f59e0b', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>
                                Notes
                            </div>
                            <div style={{ color: 'var(--text)', fontSize: 13 }}>
                                {order.notes}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {statusConfig.next && (
                            <button
                                onClick={handleAdvanceStatus}
                                className="btn primary"
                                style={{
                                    flex: 1,
                                    padding: '12px 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 8
                                }}
                            >
                                <IconCheck />
                                {statusConfig.next === 'confirmed' ? 'Confirmer' :
                                    statusConfig.next === 'preparing' ? 'En préparation' :
                                        statusConfig.next === 'ready' ? 'Prêt' :
                                            statusConfig.next === 'delivering' ? 'En livraison' :
                                                statusConfig.next === 'delivered' ? 'Livré' : statusConfig.next}
                            </button>
                        )}

                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                            <button
                                onClick={handleCancel}
                                className="btn"
                                style={{
                                    padding: '12px 16px',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    borderColor: 'rgba(239, 68, 68, 0.3)',
                                    color: '#ef4444',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8
                                }}
                            >
                                <IconX /> Annuler
                            </button>
                        )}

                        <button
                            onClick={handleBlacklist}
                            className="btn"
                            style={{
                                padding: '12px 16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8
                            }}
                            title="Blacklister ce client"
                        >
                            <IconBan />
                        </button>

                        <a
                            href={`https://wa.me/${order.customer_phone?.replace(/\+/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn"
                            style={{
                                padding: '12px 16px',
                                background: 'rgba(37, 211, 102, 0.1)',
                                borderColor: 'rgba(37, 211, 102, 0.3)',
                                color: '#25d366',
                                textDecoration: 'none'
                            }}
                        >
                            WhatsApp
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}

// Stats Card
function StatsCard({ title, value, color, icon }) {
    return (
        <div style={{
            background: 'var(--card)',
            border: '2px solid var(--border)',
            borderRadius: 16,
            padding: 20,
            textAlign: 'center'
        }}>
            <div style={{ color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase', marginBottom: 8 }}>
                {title}
            </div>
            <div style={{ color: color || 'var(--accent)', fontSize: 32, fontWeight: 900 }}>
                {value}
            </div>
        </div>
    );
}

// Main Admin Dashboard
export default function AdminDashboard() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [error, setError] = useState(null);

    // Load orders: always try Supabase first, then merge with localStorage so admin sees all orders
    const loadOrders = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        const localOrders = JSON.parse(localStorage.getItem('coq_orders') || '[]');
        const localById = new Map(localOrders.map(o => [o.id, o]));

        try {
            if (isSupabaseConfigured()) {
                const result = await getOrders();
                if (result.success && Array.isArray(result.orders)) {
                    const supabaseById = new Map(result.orders.map(o => [o.id, o]));
                    // Merge: Supabase rows take precedence; add any local-only orders
                    localById.forEach((o, id) => {
                        if (!supabaseById.has(id)) supabaseById.set(id, o);
                    });
                    const merged = Array.from(supabaseById.values())
                        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
                    setOrders(merged);
                } else {
                    setOrders(localOrders.slice().reverse());
                    if (result && !result.success) setError(result.error);
                }
            } else {
                setOrders(localOrders.slice().reverse());
            }
        } catch (err) {
            setError(err.message);
            setOrders(localOrders.slice().reverse());
        }

        setIsLoading(false);
    }, []);

    // Initial load
    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    // Real-time subscription
    useEffect(() => {
        if (!isSupabaseConfigured()) return;

        const subscription = subscribeToOrders((payload) => {
            if (payload.eventType === 'INSERT') {
                setOrders(prev => [payload.new, ...prev]);
                // Play notification sound (optional)
                try {
                    new Audio('/notification.mp3').play();
                } catch (e) { /* ignore */ }
            } else if (payload.eventType === 'UPDATE') {
                setOrders(prev => prev.map(o =>
                    o.id === payload.new.id ? payload.new : o
                ));
            }
        });

        return () => {
            subscription?.unsubscribe();
        };
    }, []);

    // Handle status change
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            if (isSupabaseConfigured()) {
                const result = await updateOrderStatus(orderId, newStatus);
                if (result.success) {
                    setOrders(prev => prev.map(o =>
                        o.id === orderId ? { ...o, status: newStatus } : o
                    ));
                }
            } else {
                // Local update
                setOrders(prev => prev.map(o =>
                    o.id === orderId ? { ...o, status: newStatus } : o
                ));
                // Update localStorage
                const localOrders = JSON.parse(localStorage.getItem('coq_orders') || '[]');
                const updated = localOrders.map(o =>
                    o.id === orderId ? { ...o, status: newStatus } : o
                );
                localStorage.setItem('coq_orders', JSON.stringify(updated));
            }
        } catch (err) {
            alert('Erreur: ' + err.message);
        }
    };

    // Handle blacklist
    const handleBlacklist = async (phone, blacklist) => {
        try {
            if (isSupabaseConfigured()) {
                await setCustomerBlacklist(phone, blacklist);
            }
            alert(`Client ${phone} ${blacklist ? 'blacklisté' : 'débloqué'}`);
        } catch (err) {
            alert('Erreur: ' + err.message);
        }
    };

    // Generate demo orders for testing
    const generateDemoOrders = () => {
        const demoOrders = [
            {
                id: `demo-${Date.now()}-1`,
                customer_name: 'Ahmed Benali',
                customer_phone: '0612345678',
                delivery_address: '123 Rue Mohammed V, Agdal',
                city: 'Agdal',
                items: [
                    { id: 1, name: 'Poulet Rôti Entier', qty: 2, price: 85 },
                    { id: 2, name: 'Frites Maison', qty: 2, price: 25 }
                ],
                total: 220,
                status: 'pending',
                created_at: new Date().toISOString()
            },
            {
                id: `demo-${Date.now()}-2`,
                customer_name: 'Fatima Zahra',
                customer_phone: '0698765432',
                delivery_address: '45 Avenue Hassan II, Hay Riad',
                city: 'Hay Riad',
                items: [
                    { id: 3, name: 'Demi Poulet', qty: 1, price: 50 },
                    { id: 4, name: 'Salade Coq', qty: 1, price: 35 },
                    { id: 5, name: 'Coca Cola', qty: 2, price: 15 }
                ],
                total: 115,
                status: 'confirmed',
                created_at: new Date(Date.now() - 1800000).toISOString() // 30 min ago
            },
            {
                id: `demo-${Date.now()}-3`,
                customer_name: 'Karim Alami',
                customer_phone: '0655443322',
                delivery_address: '78 Bd Zerktouni, Hassan',
                city: 'Hassan',
                items: [
                    { id: 1, name: 'Poulet Rôti Entier', qty: 3, price: 85 },
                    { id: 6, name: 'Riz Basmati', qty: 3, price: 20 }
                ],
                total: 315,
                status: 'preparing',
                created_at: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
            },
            {
                id: `demo-${Date.now()}-4`,
                customer_name: 'Samira Mokhtar',
                customer_phone: '0677889900',
                delivery_address: '12 Rue Ibn Sina, Salé',
                city: 'Salé',
                items: [
                    { id: 7, name: 'Menu Famille', qty: 1, price: 250 }
                ],
                total: 250,
                status: 'delivered',
                created_at: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
            }
        ];

        localStorage.setItem('coq_orders', JSON.stringify(demoOrders));
        setOrders(demoOrders);
        alert('4 commandes démo créées !');
    };

    // Filter orders
    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter(o => o.status === filter);

    // Stats
    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        today: orders.filter(o => {
            const orderDate = new Date(o.created_at).toDateString();
            return orderDate === new Date().toDateString();
        }).length,
        revenue: orders
            .filter(o => o.status === 'delivered')
            .reduce((sum, o) => sum + (o.total || 0), 0)
    };

    return (
        <div className="container" style={{ paddingTop: 40, minHeight: '80vh' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h2 style={{ color: 'var(--text)', marginBottom: 8 }}>
                        <span>Tableau de</span> <span style={{ color: 'var(--accent)' }}>Bord</span>
                    </h2>
                    <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                        Gérez vos commandes en temps réel
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button
                        onClick={generateDemoOrders}
                        className="btn"
                        style={{ background: 'var(--accent)', color: 'white' }}
                    >
                        + Démo
                    </button>
                    <button
                        onClick={loadOrders}
                        className="btn"
                        style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                        disabled={isLoading}
                    >
                        <IconRefresh /> {isLoading ? 'Chargement...' : 'Actualiser'}
                    </button>
                    <Link to="/" className="btn" style={{ textDecoration: 'none' }}>
                        Retour au Site
                    </Link>
                </div>
            </div>

            {/* Supabase Status */}
            {!isSupabaseConfigured() && (
                <div style={{
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '2px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 24,
                    color: '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                }}>
                    <IconBan />
                    <div>
                        <strong>Mode hors-ligne</strong>: Supabase n'est pas configuré. Les commandes sont sauvegardées localement.
                        <br />
                        <span style={{ fontSize: 13 }}>Configurez vos clés Supabase dans <code>src/supabaseClient.js</code></span>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 16,
                marginBottom: 32
            }}>
                <StatsCard title="Total" value={stats.total} color="var(--text)" />
                <StatsCard title="En attente" value={stats.pending} color="#f59e0b" />
                <StatsCard title="Aujourd'hui" value={stats.today} color="#3b82f6" />
                <StatsCard title="Revenus" value={`${stats.revenue} DH`} color="#22c55e" />
            </div>

            {/* Filter Tabs */}
            <div style={{
                display: 'flex',
                gap: 8,
                marginBottom: 24,
                overflowX: 'auto',
                paddingBottom: 8
            }}>
                {[
                    { id: 'all', label: 'Tous' },
                    { id: 'pending', label: 'En attente' },
                    { id: 'confirmed', label: 'Confirmés' },
                    { id: 'preparing', label: 'En préparation' },
                    { id: 'delivering', label: 'En livraison' },
                    { id: 'delivered', label: 'Livrés' },
                    { id: 'cancelled', label: 'Annulés' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        style={{
                            padding: '10px 20px',
                            borderRadius: 10,
                            border: '2px solid',
                            borderColor: filter === tab.id ? 'var(--accent)' : 'var(--border)',
                            background: filter === tab.id ? 'rgba(220,20,20,0.1)' : 'var(--card)',
                            color: filter === tab.id ? 'var(--accent)' : 'var(--text)',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.3s'
                        }}
                    >
                        {tab.label}
                        {tab.id !== 'all' && (
                            <span style={{
                                marginLeft: 8,
                                background: 'var(--luxury-dark)',
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontSize: 12
                            }}>
                                {orders.filter(o => o.status === tab.id).length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Error message */}
            {error && (
                <div style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '2px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 24,
                    color: '#ef4444'
                }}>
                    Erreur: {error}
                </div>
            )}

            {/* Orders List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
                        Chargement des commandes...
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: 60,
                        background: 'var(--card)',
                        borderRadius: 16,
                        color: 'var(--muted)'
                    }}>
                        Aucune commande {filter !== 'all' ? `${STATUS_CONFIG[filter]?.label?.toLowerCase() || ''}` : ''}
                    </div>
                ) : (
                    filteredOrders.map(order => (
                        <OrderCard
                            key={order.id}
                            order={order}
                            onStatusChange={handleStatusChange}
                            onBlacklist={handleBlacklist}
                        />
                    ))
                )}
            </div>

            {/* Pulse animation for pending orders */}
            <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4); }
          50% { box-shadow: 0 0 0 10px rgba(245, 158, 11, 0); }
        }
      `}</style>
        </div>
    );
}
