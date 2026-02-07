/*
  Admin Dashboard for Coq Magic
  Full-featured dashboard with Orders, Users, and Menu management
*/

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import PaginationControls from './PaginationControls';
import toast, { Toaster } from 'react-hot-toast';
import {
    supabase,
    updateOrderStatus,
    // setCustomerBlacklist, // Removed unused import
    subscribeToOrders,
    isSupabaseConfigured,
    updateUserRole,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateReservationStatus,
    markMessageRead
} from './supabaseClient';
import AnalyticsSection from './AnalyticsSection';
import GlowingRedShadow from './components/ui/GlowingRedShadow';
import CustomSelect from './components/ui/CustomSelect'; // Custom Select Imported at TOP LEVEL
import OrderReceipt from './OrderReceipt';
import {
    IconUsers, IconCheck, IconTrash, IconEdit, IconPlus,
    IconSearch, IconRefresh, IconStar, IconCalendar,
    IconVolume, IconMute, IconOrder, IconChart, IconClock, IconEmail, IconMenu, IconPhone,
    IconBan, IconLocation, IconFastForward, IconWhatsApp
} from './components/Icons';

const IS_DEV = process.env.NODE_ENV !== 'production';

// 🎵 SON DE NOTIFICATION
// Fichier personnalisé par l'utilisateur
const NOTIFICATION_SOUND_URL = "/new-notification-014-363678.mp3";

// Inject responsive CSS for mobile dashboard
const DASHBOARD_CSS = `
/* Base Dashboard Styles */
 .admin-dashboard { padding: 12px; max-width: 100%; /* overflow handled by body */ }

/* Custom Input & Select Styling - SCOPED TO DASHBOARD ONLY */
.admin-dashboard input[type="number"],
.admin-dashboard input[type="text"],
.admin-dashboard textarea,
.admin-dashboard select {
    appearance: none !important;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    background-color: var(--bg) !important;
    border: 1px solid var(--border) !important;
    border-radius: 8px !important;
    color: var(--text) !important;
    font-size: 15px !important;
    padding: 14px !important;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
    box-shadow: 0 2px 5px rgba(0,0,0,0.05) !important;
    cursor: pointer !important;
}
.admin-dashboard select:hover {
    border-color: var(--accent) !important;
    transform: translateY(-1px) !important;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
}
.admin-dashboard input:focus,
.admin-dashboard select:focus,
.admin-dashboard textarea:focus {
    outline: none !important;
    border-color: var(--accent) !important;
    background-color: var(--card) !important; /* Slightly lighter on focus */
    box-shadow: 0 0 0 4px rgba(220, 20, 20, 0.15) !important;
}
.admin-dashboard select,
.admin-dashboard .admin-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%23ef4444' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") !important;
    background-repeat: no-repeat !important;
    background-position: right 16px center !important;
    padding-right: 46px !important;
    min-height: 48px !important;
    font-weight: 500 !important;
}
.admin-dashboard select option,
.admin-dashboard .admin-select option {
    background: #1e1e2e !important; /* Hardcoded dark for contrast if var not avail, or var */
    background-color: var(--bg) !important;
    color: var(--text) !important;
    padding: 16px !important;
    font-size: 15px !important;
}
.admin-dashboard input[type="number"]::-webkit-inner-spin-button,
.admin-dashboard input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none !important;
    margin: 0 !important;
}
.admin-dashboard input[type="number"] { -moz-appearance: textfield !important; }

/* Menu Grid - 4 columns desktop, 2 columns mobile - SCOPED TO DASHBOARD */
.admin-dashboard .menu-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 16px !important; }

/* Menu Cards - slightly more compact than public menu cards */
.admin-dashboard .card { padding: 14px !important; border-radius: 14px !important; }
.admin-dashboard .card h3 { font-size: 16px !important; margin: 12px 0 8px !important; }
.admin-dashboard .card .price { font-size: 20px !important; margin-top: 12px !important; }
.admin-dashboard .card .thumb { margin-bottom: 12px !important; border-radius: 12px !important; }

/* Order Cards */
.admin-dashboard .order-card { margin-bottom: 12px; }

/* Mobile First - Dashboard Layout */
.admin-dashboard .admin-header { flex-direction: column; gap: 16px; text-align: center; }
.admin-dashboard .admin-tabs { overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 4px; scrollbar-width: none; display: flex; gap: 8px; }
.admin-dashboard .admin-tabs::-webkit-scrollbar { display: none; }
.admin-dashboard .admin-stats { grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
.admin-dashboard .admin-filters { flex-direction: column; width: 100%; gap: 8px; }
.admin-dashboard .admin-filters button { width: 100%; justify-content: center; font-size: 13px !important; padding: 10px 12px !important; }
.admin-dashboard .mobile-card { flex-direction: column; gap: 12px; }

/* Tablet+ (768px and up) */
@media (min-width: 768px) {
    .admin-dashboard { padding: 40px 20px; }
    .admin-dashboard .admin-header { flex-direction: row; text-align: left; }
    .admin-dashboard .admin-stats { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; }
    .admin-dashboard .admin-filters { flex-direction: row; width: auto; }
    .admin-dashboard .admin-filters button { width: auto; }
    .admin-dashboard .mobile-card { flex-direction: row; }
    .admin-dashboard .menu-grid { grid-template-columns: repeat(4, 1fr) !important; }
}

/* Mobile Phone (600px and below) - COMPREHENSIVE FIX */
@media (max-width: 600px) {
    /* Make dashboard full width on mobile */
    .admin-dashboard { 
        padding: 10px !important; 
        min-width: 0 !important; 
        max-width: 100vw !important;
        width: 100% !important;
        overflow-x: hidden !important;
    }
    
    /* Override container restrictions on mobile */
    .admin-dashboard.container {
        max-width: 100% !important;
        padding-left: 10px !important;
        padding-right: 10px !important;
    }
    
    /* Stats grid - 2 columns on mobile */
    .admin-dashboard .admin-stats { grid-template-columns: 1fr 1fr !important; gap: 8px !important; }
    
    /* Menu grid - 2 columns on mobile */
    .admin-dashboard .menu-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
    
    /* Order cards - Full width, compact layout */
    .admin-dashboard .order-card {
        width: 100% !important;
        margin-bottom: 12px !important;
        padding-right: 40px !important;
    cursor: pointer !important;
    min-height: 44px !important;
    border-radius: 10px !important;
}
/* Custom Date Input Icon Red */
.admin-dashboard input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(36%) sepia(87%) saturate(2222%) hue-rotate(338deg) brightness(97%) contrast(92%); /* Red filter roughly #ef4444 */
    cursor: pointer;
}
    
    /* Order actions - Stack vertically */
    .admin-dashboard .order-actions { 
        flex-direction: column !important; 
        gap: 8px !important;
        width: 100% !important;
    }
    .admin-dashboard .order-actions button, 
    .admin-dashboard .order-actions a { 
        width: 100% !important; 
        justify-content: center !important; 
        padding: 12px !important;
        font-size: 13px !important;
    }
    
    /* Header text */
    .admin-dashboard h2 { font-size: 18px !important; }
    .admin-dashboard p { font-size: 13px !important; }
    
    /* Filter buttons - Horizontal scroll */
    .admin-dashboard > div > div:nth-child(3) > div:first-child {
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch !important;
        scrollbar-width: none !important;
        padding-bottom: 8px !important;
    }
    
    /* Tabs - Horizontal scroll */
    .admin-dashboard > div:nth-child(4) {
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch !important;
        flex-wrap: nowrap !important;
    }
    .admin-dashboard > div:nth-child(4) button {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        padding: 10px 14px !important;
        font-size: 12px !important;
    }
    
    /* Modal content */
    .admin-dashboard .modal-content { 
        width: 95% !important; 
        padding: 16px !important; 
        max-height: 85vh !important; 
        overflow-y: auto !important; 
    }
    .admin-dashboard .rec-modal-item { padding: 14px !important; }
    
    /* Role badge - Smaller on mobile */
    .admin-dashboard span[style*="borderRadius: 20"] {
        font-size: 10px !important;
        padding: 3px 8px !important;
    }
}

/* Recommendation Modal Styling */
.rec-modal-overlay {
    backdrop-filter: blur(8px) !important;
    background: rgba(0, 0, 0, 0.85) !important;
}
.rec-modal-content {
    background: linear-gradient(145deg, var(--card), var(--bg)) !important;
    border: 2px solid var(--accent) !important;
    box-shadow: 0 25px 80px rgba(220, 20, 20, 0.3) !important;
}
.rec-modal-item {
    transition: all 0.2s ease !important;
    border: 1px solid var(--border) !important;
}
.rec-modal-item:hover {
    background: rgba(220, 20, 20, 0.1) !important;
    border-color: var(--accent) !important;
    transform: translateX(4px) !important;
}
`;

// Inject styles on mount
if (typeof document !== 'undefined' && !document.getElementById('admin-dashboard-styles')) {
    // ...
    const style = document.createElement('style');
    style.id = 'admin-dashboard-styles';
    style.textContent = DASHBOARD_CSS;
    document.head.appendChild(style);
}



// Icons are now imported from ./components/Icons.js


// Order status configuration
// Order status configuration - STREAMLINED (3 Clicks Max)
const STATUS_CONFIG = {
    pending: { label: 'NOUVEAU', color: '#ef4444', next: 'preparing' },
    preparing: { label: 'En Cuisine', color: '#f59e0b', next: 'delivering' },
    delivering: { label: 'En Route', color: '#3b82f6', next: 'delivered' },
    delivered: { label: 'Terminé', color: '#10b981', next: null },
    cancelled: { label: 'Annulé', color: '#6b7280', next: null }
};

const ROLE_CONFIG = {
    admin: { label: 'Administrateur', color: '#ef4444' },
    manager: { label: 'Gérant', color: '#8b5cf6' },
    equipier: { label: 'Équipier', color: '#3b82f6' },
    client: { label: 'Client', color: '#6b7280' }
};

// Time ago helper
function timeAgo(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
    return date.toLocaleDateString('fr-FR');
}


function ConfirmModal({ show, title, message, confirmText, cancelText, onConfirm, onCancel, danger }) {
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
        } catch (err) {
            console.error('Confirm action error:', err);
        }
        setLoading(false);
        onCancel(); // Close modal after action
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 10000, padding: 20, backdropFilter: 'blur(4px)'
        }} onClick={onCancel}>
            <div style={{
                background: 'var(--card)', borderRadius: 16, padding: '28px 24px',
                maxWidth: 380, width: '100%', textAlign: 'center',
                border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }} onClick={e => e.stopPropagation()}>
                <div style={{
                    width: 56, height: 56, background: danger ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 20px', border: `2px solid ${danger ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'} `
                }}>
                    {danger ? <IconBan /> : <IconCheck />}
                </div>
                <h3 style={{ color: 'var(--text)', margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}>{title}</h3>
                <p style={{ color: 'var(--muted)', margin: '0 0 24px', fontSize: 14, lineHeight: 1.5 }}>{message}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button onClick={handleConfirm} disabled={loading} style={{
                        width: '100%', padding: '14px 20px', fontSize: 15, fontWeight: 600,
                        background: danger ? '#ef4444' : '#3b82f6', color: '#fff',
                        border: 'none', borderRadius: 8, cursor: loading ? 'wait' : 'pointer',
                        opacity: loading ? 0.7 : 1
                    }}>{loading ? 'Chargement...' : (confirmText || 'Confirmer')}</button>
                    <button onClick={onCancel} disabled={loading} style={{
                        width: '100%', padding: '14px 20px', fontSize: 15,
                        background: 'transparent', border: '1px solid var(--border)',
                        color: 'var(--muted)', borderRadius: 8, cursor: 'pointer'
                    }}>{cancelText || 'Annuler'}</button>
                </div>
            </div>
        </div>
    );
}


function OrderCard({ order, onStatusChange, onShowConfirm, onPrint }) {
    const [isExpanded, setIsExpanded] = useState(order.status === 'pending'); // Auto expand new orders
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;

    // Is this a new order? (Pending)
    const isNew = order.status === 'pending';

    const handleAdvanceStatus = () => {
        if (statusConfig.next) {
            const nextStatus = statusConfig.next;
            // Use Label for confirmation
            const nextLabel = STATUS_CONFIG[nextStatus]?.label || nextStatus;

            onShowConfirm({
                title: 'Confirmer la commande',
                message: `Passer la commande à l'étape "${nextLabel}" ?`,
                confirmText: 'Confirmer',
                onConfirm: async () => {
                    const result = await onStatusChange(order.id, nextStatus);
                    if (!result?.success) {
                        toast.error('Erreur: ' + (result?.error || 'Échec'));
                    }
                },
                danger: false
            });
        }
    };

    const handleFastTrack = () => {
        onShowConfirm({
            title: 'Terminer Rapidement',
            message: 'Marquer cette commande comme TERMINÉE (Livrée) immédiatement ? Toutes les étapes intermédiaires seront ignorées.',
            confirmText: 'Terminer (Livré)',
            onConfirm: async () => {
                const result = await onStatusChange(order.id, 'delivered');
                if (!result?.success) toast.error('Erreur update');
            },
            danger: false
        });
    };

    const handleCancel = () => {
        onShowConfirm({
            title: 'Annuler la commande',
            message: 'Êtes-vous sûr ? Cette action est irréversible.',
            confirmText: 'Oui, Annuler',
            onConfirm: async () => {
                const result = await onStatusChange(order.id, 'cancelled');
                if (!result?.success) toast.error('Erreur annulation');
            },
            danger: true
        });
    };

    // Format phone for WhatsApp (Morocco +212)
    const getWhatsAppLink = () => {
        const phone = order.customer_phone || '';
        let cleaned = phone.replace(/\D/g, '');
        if (cleaned.startsWith('0')) cleaned = '212' + cleaned.substring(1);
        else if (!cleaned.startsWith('212')) cleaned = '212' + cleaned;
        return `https://wa.me/${cleaned}`;
    };

    const content = (
        <>
            {/* Header */}
            <div className="mobile-card" style={{ padding: 16, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                onClick={() => setIsExpanded(!isExpanded)}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <span style={{
                            background: statusConfig.color, color: '#fff', padding: '4px 10px',
                            borderRadius: 20, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px'
                        }}>
                            {statusConfig.label}
                        </span>
                        {/* Order Number */}
                        {order.order_number && (
                            <span style={{
                                background: 'rgba(255,255,255,0.1)', color: 'var(--text)', padding: '4px 8px',
                                borderRadius: 4, fontSize: 11, fontWeight: 700, border: '1px solid var(--border)'
                            }}>#{order.order_number}</span>
                        )}
                        <span style={{ color: 'var(--muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <IconClock /> {timeAgo(order.created_at)}
                        </span>
                    </div>
                    <h4 style={{ color: 'var(--text)', margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{order.customer_name || 'Client'}</h4>
                    <div style={{ color: 'var(--accent)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                        <IconPhone /> {order.customer_phone}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--accent)', fontSize: 22, fontWeight: 800 }}>{order.total ?? 0} DH</div>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>{order.items?.length || 0} article(s)</div>
                </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
                    {/* Address */}
                    <div style={{ padding: '12px 0', display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--muted)', fontSize: 14 }}>
                        <IconLocation />
                        <div>
                            <div style={{ color: 'var(--text)' }}>{order.delivery_address || 'Adresse non spécifiée'}</div>
                            {order.delivery_zone && (
                                <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 2, fontWeight: 600 }}>
                                    Zone: {order.delivery_zone}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Customer Notes */}
                    {order.notes && (
                        <div style={{
                            background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)',
                            borderRadius: 8, padding: '12px', marginBottom: 16, fontSize: 14, color: '#f59e0b'
                        }}>
                            <strong>Note du client:</strong> {order.notes}
                        </div>
                    )}

                    {/* Items */}
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: 12, marginBottom: 16 }}>
                        {(order.items || []).map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, borderBottom: idx < order.items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                <span style={{ color: 'var(--text)', fontWeight: 500 }}>
                                    <span style={{ color: 'var(--accent)', marginRight: 8 }}>{item.qty}x</span>
                                    {item.title || item.name}
                                </span>
                                <span style={{ color: 'var(--muted)' }}>{(item.price || 0) * (item.qty || 1)} DH</span>
                            </div>
                        ))}
                    </div>

                    {/* Actions - Legacy Style + FastTrack */}
                    <div className="order-actions" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>

                        {/* 1. Confirmer (Next Step) - RED as requested */}
                        {statusConfig.next && (
                            <button type="button" onClick={handleAdvanceStatus} style={{
                                flex: 2, padding: '14px', background: '#ef4444',
                                color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                fontWeight: 600, fontSize: 15,
                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)', // Red glow
                                transition: 'transform 0.2s'
                            }}>
                                <IconCheck /> Confirmer
                            </button>
                        )}

                        {/* 2. Fast Track (Skip to Finish) - Only for non-delivered/cancelled */}
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <button type="button" onClick={handleFastTrack} style={{
                                padding: '14px', background: 'var(--card)',
                                border: '1px solid var(--accent)', color: 'var(--accent)',
                                borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }} title="Passer directement à Terminé (Livré)">
                                <IconFastForward />
                            </button>
                        )}

                        {/* Break row on mobile? No, flex wrap handles it */}

                        {/* 3. WhatsApp */}
                        <a href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer" style={{
                            flex: 1, padding: '14px', background: '#25d366',
                            border: 'none', color: '#fff',
                            borderRadius: 10, textDecoration: 'none', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 15, fontWeight: 600,
                            minWidth: '120px'
                        }}>
                            <IconWhatsApp /> WhatsApp
                        </a>

                        {/* 4. Annuler */}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                            <button type="button" onClick={handleCancel} style={{
                                padding: '14px', background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444',
                                borderRadius: 10, cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', fontWeight: 600
                            }}>
                                Annuler
                            </button>
                        )}

                        {/* 5. Print Ticket */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (typeof onPrint === 'function') {
                                    onPrint(order);
                                }
                            }}
                            style={{
                                padding: '14px',
                                background: 'var(--card)',
                                border: '1px solid var(--border)',
                                color: 'var(--text)',
                                borderRadius: 10,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 600,
                                flex: 1,
                                minWidth: '160px'
                            }}
                        >
                            Imprimer le ticket
                        </button>
                    </div>
                </div>
            )}
        </>
    );

    if (isNew) {
        // Red Glow for New Orders
        // Removed outer border because GlowingRedShadow handles visual container
        // Added margin bottom to separating cards
        return (
            <div style={{ marginBottom: 16 }}>
                <GlowingRedShadow>{content}</GlowingRedShadow>
            </div>
        );
    }

    // Default Card (No Red Border unless specifically requested, user said "no other card except the new ones are in the red")
    // isNew uses Red Glow. Others use standard border.
    return (
        <div className="order-card" style={{
            background: 'var(--card)',
            border: '1px solid var(--border)', // Standard border
            borderRadius: 16, overflow: 'hidden', transition: 'all 0.3s'
        }}>
            {content}
        </div>
    );
}



function UsersTab({ onShowConfirm }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Filter state: 'staff', 'clients', 'all'
    const [roleFilter, setRoleFilter] = useState('staff');
    const [searchTerm, setSearchTerm] = useState('');

    const loadUsers = useCallback(async (page = currentPage, size = pageSize, filter = roleFilter, search = searchTerm) => {
        setLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setUsers([]);
                return;
            }

            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('UsersTab: Loading users page', page, 'filter:', filter);

            // Build query
            let query = supabase
                .from('user_profiles')
                .select('*', { count: 'exact' })
                .order('created_at', { ascending: false });

            // Apply role filter
            if (filter === 'staff') {
                query = query.in('role', ['admin', 'manager', 'gerant', 'equipier']);
            } else if (filter === 'clients') {
                query = query.or('role.eq.client,role.is.null');
            }
            // 'all' = no filter

            // Apply search filter (on email or full_name)
            if (search.trim()) {
                query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
            }

            // Apply pagination
            query = query.range(from, to);

            const { data, error, count } = await query;

            if (error) {
                console.error('UsersTab error:', error);
                setUsers([]);
                return;
            }

            setUsers(data || []);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            if (IS_DEV) console.log('UsersTab: Loaded', data?.length, 'of', count, 'users');
        } catch (e) {
            console.error('UsersTab exception:', e);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, roleFilter, searchTerm]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // Handle page change
    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    // Handle page size change
    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
    };

    // Handle filter change
    const handleFilterChange = (newFilter) => {
        setRoleFilter(newFilter);
        setCurrentPage(1); // Reset to page 1
    };

    // Handle search
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1); // Reset to page 1
    };

    const handleRoleChange = (user, newRole) => {
        onShowConfirm({
            title: 'Changer le rôle',
            message: `Changer le rôle de ${user.email} en "${ROLE_CONFIG[newRole]?.label}" ?`,
            onConfirm: async () => {
                const result = await updateUserRole(user.id, newRole);
                if (result.success) loadUsers();
            },
            danger: false
        });
    };

    // Filter labels
    const FILTER_LABELS = {
        staff: 'Staff',
        clients: 'Clients',
        all: 'Tous les utilisateurs'
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <h3 style={{ color: 'var(--text)', margin: 0 }}>
                    Utilisateurs <span style={{ color: 'var(--muted)', fontSize: 14 }}>({totalItems})</span>
                </h3>
                <button onClick={() => loadUsers()} className="btn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconRefresh /> Actualiser
                </button>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                {/* Role Filter Dropdown */}
                <CustomSelect
                    value={roleFilter}
                    onChange={handleFilterChange}
                    options={[
                        { value: 'staff', label: 'Staff' },
                        { value: 'clients', label: 'Clients' },
                        { value: 'all', label: 'Tous les utilisateurs' }
                    ]}
                    className="admin-custom-select"
                />

                {/* Search Bar */}
                <input
                    type="text"
                    placeholder="Rechercher par nom ou email..."
                    value={searchTerm}
                    onChange={handleSearch}
                    style={{
                        flex: 1, minWidth: 200, padding: '10px 16px', borderRadius: 8,
                        background: 'var(--card)', border: '1px solid var(--border)',
                        color: 'var(--text)', fontSize: 14
                    }}
                />
            </div>

            {/* Loading State */}
            {
                loading ? (
                    <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>
                        Chargement des utilisateurs...
                    </div>
                ) : users.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>
                        Aucun utilisateur trouvé pour "{FILTER_LABELS[roleFilter]}"
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {users.map(user => (
                            <div key={user.id} style={{
                                background: 'var(--card)', border: '1px solid var(--border)',
                                borderRadius: 12, padding: 16, display: 'flex', justifyContent: 'space-between',
                                alignItems: 'center', flexWrap: 'wrap', gap: 12
                            }}>
                                <div>
                                    <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4 }}>
                                        {user.full_name || user.email?.split('@')[0] || 'Utilisateur'}
                                    </div>
                                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>{user.email}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <span style={{
                                        background: ROLE_CONFIG[user.role]?.color || '#6b7280',
                                        color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600
                                    }}>
                                        {ROLE_CONFIG[user.role]?.label || 'Client'}
                                    </span>
                                    <select
                                        className="admin-select"
                                        value={user.role || 'client'}
                                        onChange={(e) => handleRoleChange(user, e.target.value)}
                                        style={{
                                            padding: '10px 36px 10px 14px', background: 'var(--card)', color: 'var(--text)',
                                            border: '1px solid var(--border)', borderRadius: 10, fontSize: 13, minHeight: 40
                                        }}
                                    >
                                        <option value="client">Client</option>
                                        <option value="equipier">Équipier</option>
                                        <option value="manager">Gérant</option>
                                        <option value="admin">Administrateur</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            }

            {/* Pagination */}
            <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalItems={totalItems}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                isLoading={loading}
            />
        </div >
    );
}


function MenuTab({ onShowConfirm }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [form, setForm] = useState({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false, available: true });
    const [recModal, setRecModal] = useState({ show: false, pendingItem: null });

    const [featuredItems, setFeaturedItems] = useState([]);
    const [menuSearchTerm, setMenuSearchTerm] = useState(''); // Moved state to MenuTab

    const normalizeCategory = useCallback((value) => {
        if (!value) return '';
        const v = String(value)
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[_-]+/g, ' ');

        const legacyToReal = {
            poulets: 'poulet',
            coquelets: 'poulet',
            grillades: 'grillade',
            salades: 'salade'
        };
        if (legacyToReal[v]) return legacyToReal[v];

        if (v.endsWith('s')) {
            const singular = v.slice(0, -1);
            if (legacyToReal[singular]) return legacyToReal[singular];
            return singular;
        }
        return v;
    }, []);

    const sortMenuItems = useCallback((list) => {
        const weight = (it) => {
            if (it?.is_featured) return 0;
            // Unavailable items should be at the bottom
            if (it?.is_available === false) return 100;
            const c = normalizeCategory(it?.category || it?.cat);
            const w = {
                'entree': 1, 'entrée': 1,
                'poisson': 2,
                'grillade': 3,
                'poulet': 4,
                'accompagnement': 5,
                'dessert': 6,
                'boisson': 7
            };
            return w[c] || 99;
        };

        return [...list].sort((a, b) => {
            const wa = weight(a);
            const wb = weight(b);
            if (wa !== wb) return wa - wb;
            return String(a?.title || '').localeCompare(String(b?.title || ''), 'fr');
        });
    }, [normalizeCategory]);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    // const [totalPages, setTotalPages] = useState(1); // Unused

    const [totalItems, setTotalItems] = useState(0);

    const fetchFeaturedItems = useCallback(async () => {
        try {
            if (!isSupabaseConfigured()) {
                setFeaturedItems([]);
                return [];
            }

            const { data, error } = await supabase
                .from('menu_items')
                .select('id,title,price,image_url,is_featured')
                .eq('is_featured', true)
                .order('title', { ascending: true })
                .limit(50);

            if (error) {
                console.error('MenuTab fetchFeaturedItems error:', error);
                setFeaturedItems([]);
                return [];
            }

            const list = data || [];
            setFeaturedItems(list);
            return list;
        } catch (e) {
            console.error('MenuTab fetchFeaturedItems exception:', e);
            setFeaturedItems([]);
            return [];
        }
    }, []);

    const loadMenu = useCallback(async (page = currentPage, size = pageSize) => {
        setLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setItems([]);
                return;
            }

            if (IS_DEV) console.log('MenuTab: Loading menu items');

            const { data, error } = await supabase
                .from('menu_items')
                .select('*', { count: 'estimated' })
                .order('title', { ascending: true });

            if (error) {
                console.error('MenuTab error:', error);
                setItems([]);
                return;
            }

            const sortedItems = sortMenuItems(data || []);
            setItems(sortedItems);
            const nextTotalPages = sortedItems.length ? Math.ceil(sortedItems.length / size) : 1;
            setTotalItems(sortedItems.length);
            // setTotalPages(nextTotalPages); // Unused
            if (page > nextTotalPages) {
                setCurrentPage(1);
            }

            fetchFeaturedItems();

            if (IS_DEV) console.log('MenuTab: Loaded', sortedItems.length, 'items');
        } catch (e) {
            console.error('MenuTab exception:', e);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, fetchFeaturedItems, sortMenuItems]);

    useEffect(() => {
        loadMenu();
    }, [loadMenu]);

    useEffect(() => {
        fetchFeaturedItems();
    }, [fetchFeaturedItems]);

    const filteredMenuItems = useMemo(() => {
        if (!menuSearchTerm) return items;
        const term = menuSearchTerm.toLowerCase();
        return items.filter(i =>
            i.title.toLowerCase().includes(term) ||
            (i.category && i.category.toLowerCase().includes(term))
        );
    }, [items, menuSearchTerm]);

    const pagedItems = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredMenuItems.slice(start, start + pageSize);
    }, [filteredMenuItems, currentPage, pageSize]);

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        loadMenu(newPage, pageSize);
    };
    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setCurrentPage(1);
        loadMenu(1, newSize);
    };

    const handleSubmit = async () => {
        if (!form.title || !form.price || !form.category) return;

        const itemData = {
            title: form.title,
            description: form.description,
            price: parseFloat(form.price),
            category: form.category,
            image_url: form.image_url,
            is_featured: form.is_featured
        };

        let result;
        const isTryingToFeature = !!itemData.is_featured && (!editItem || !editItem.is_featured);
        if (isTryingToFeature) {
            const currentFeatured = await fetchFeaturedItems();
            if (currentFeatured.length >= 8) {
                if (editItem) {
                    result = await updateMenuItem(editItem.id, { ...itemData, is_featured: false });
                    if (result.success) {
                        setRecModal({ show: true, pendingItem: { ...editItem, ...itemData, is_featured: false } });
                    }
                } else {
                    result = await createMenuItem({ ...itemData, is_featured: false });
                    if (result.success) {
                        setRecModal({ show: true, pendingItem: { ...result.item, is_featured: false } });
                    }
                }
                return;
            }
        }

        if (editItem) result = await updateMenuItem(editItem.id, itemData);
        else result = await createMenuItem(itemData);

        if (result.success) {
            setShowForm(false);
            setEditItem(null);
            setForm({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false, available: true });
            loadMenu();
        }
    };

    const handleEdit = (item, event) => {
        // Prevent any default behavior and stop propagation
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        // Store current scroll position
        const scrollY = window.scrollY;

        setEditItem(item);
        setForm({
            title: item.title,
            description: item.description || '',
            price: item.price.toString(),
            category: item.category || item.cat || '',
            image_url: item.image_url || '',
            is_featured: !!item.is_featured,
            available: item.is_available !== false // FIX: Use is_available column
        });
        setShowForm(true);

        // Restore scroll position after form shows
        requestAnimationFrame(() => {
            window.scrollTo({ top: scrollY, behavior: 'auto' });
        });
    };

    const handleDelete = (item) => {
        onShowConfirm({
            title: 'Supprimer cet article',
            message: `Êtes-vous sûr de vouloir supprimer "${item.title}" du menu ?`,
            onConfirm: async () => {
                const result = await deleteMenuItem(item.id);
                if (result.success) loadMenu();
            },
            danger: true
        });
    };

    // DEBUG: Trace scroll events
    useEffect(() => {
        const handleScroll = () => {
            if (IS_DEV) console.log('Scroll event:', window.scrollY);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleToggleAvailable = async (item) => {
        // FIX: Properly handle toggle - if currently available (true or undefined/null), set to false; if false, set to true
        const isCurrentlyAvailable = item.is_available !== false;
        const newAvailability = !isCurrentlyAvailable;
        if (IS_DEV) console.log('Toggling availability for:', item.title, 'Current:', item.is_available, '→ New:', newAvailability);
        const result = await updateMenuItem(item.id, { is_available: newAvailability });
        if (result.success) {
            if (IS_DEV) console.log('Toggle success, reloading menu...');
            loadMenu();
        } else {
            console.error('Toggle failed:', result.error);
        }
    };

    const handleToggleFeatured = async (item, event) => {
        // Prevent any default behavior and stop propagation
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        // Store current scroll position
        const scrollY = window.scrollY;

        if (item.is_featured) {
            // Unfeature is always allowed
            const result = await updateMenuItem(item.id, { is_featured: false });
            if (result.success) {
                await fetchFeaturedItems();
                await loadMenu();
                // Restore scroll position after reload
                requestAnimationFrame(() => {
                    window.scrollTo({ top: scrollY, behavior: 'auto' });
                });
            }
        } else {
            // Feature check limit
            const currentFeatured = await fetchFeaturedItems();
            if (currentFeatured.length >= 8) {
                setRecModal({ show: true, pendingItem: item });
            } else {
                const result = await updateMenuItem(item.id, { is_featured: true });
                if (result.success) {
                    await fetchFeaturedItems();
                    await loadMenu();
                    // Restore scroll position after reload
                    requestAnimationFrame(() => {
                        window.scrollTo({ top: scrollY, behavior: 'auto' });
                    });
                }
            }
        }
    };

    const handleReplaceRec = async (itemToRemove) => {
        // Remove old
        await updateMenuItem(itemToRemove.id, { is_featured: false });
        // Add new if pending
        if (recModal.pendingItem) {
            await updateMenuItem(recModal.pendingItem.id, { is_featured: true });
        }
        setRecModal({ show: false, pendingItem: null });
        fetchFeaturedItems();
        loadMenu();
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Chargement du menu...</div>;
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <h3 style={{ color: 'var(--text)', margin: 0 }}>
                    Menu <span style={{ color: 'var(--muted)', fontSize: 14 }}>({totalItems} articles)</span>
                </h3>
                <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            placeholder="Rechercher..."
                            value={menuSearchTerm}
                            onChange={(e) => { setMenuSearchTerm(e.target.value); setCurrentPage(1); }}
                            style={{
                                padding: '10px 16px 10px 36px', borderRadius: 8, border: '1px solid var(--border)',
                                background: 'var(--card)', color: 'var(--text)', fontSize: 14, width: 200
                            }}
                        />
                        <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}>
                            <IconSearch size={16} />
                        </div>
                    </div>
                    <button type="button" onClick={(e) => { e.preventDefault(); setEditItem(null); setForm({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false, available: true }); setShowForm(true); }}
                        className="btn" style={{ background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconPlus /> Ajouter
                    </button>
                    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); loadMenu(); }} className="btn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconRefresh /> Actualiser
                    </button>
                </div>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', zIndex: 10000, padding: 20
                }} onClick={() => setShowForm(false)}>
                    <div style={{
                        background: 'var(--card)', borderRadius: 16, padding: 24,
                        maxWidth: 450, width: '100%', maxHeight: '90vh', overflow: 'auto'
                    }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ color: 'var(--text)', margin: '0 0 20px' }}>
                            {editItem ? 'Modifier l\'article' : 'Ajouter un article'}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <input placeholder="Nom de l'article *" value={form.title}
                                onChange={e => setForm({ ...form, title: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 15 }} />
                            <input placeholder="Description" value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 15 }} />
                            <input placeholder="Prix (DH) *" type="number" value={form.price}
                                onChange={e => setForm({ ...form, price: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 15 }} />

                            <CustomSelect
                                value={form.category}
                                onChange={(val) => setForm({ ...form, category: val })}
                                placeholder="Catégorie *"
                                options={[
                                    { value: 'grillade', label: 'Grillade' },
                                    { value: 'poulet', label: 'Poulet' },
                                    { value: 'salade', label: 'Salade' },
                                    { value: 'accompagnement', label: 'Accompagnement' },
                                    { value: 'menu', label: 'Menu' },
                                    { value: 'boissons', label: 'Boissons' },
                                    { value: 'jus', label: 'Jus' }
                                ]}
                            />
                            <input placeholder="URL de l'image" value={form.image_url}
                                onChange={e => setForm({ ...form, image_url: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 15 }} />

                            {/* Featured Toggle */}
                            <label style={{
                                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                                padding: '12px 16px', background: form.is_featured ? 'rgba(220,20,20,0.1)' : 'var(--bg)',
                                border: form.is_featured ? '1px solid var(--accent)' : '1px solid var(--border)',
                                borderRadius: 8, transition: 'all 0.2s'
                            }}>
                                <input type="checkbox" checked={form.is_featured}
                                    onChange={e => setForm({ ...form, is_featured: e.target.checked })}
                                    style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
                                <span style={{ color: form.is_featured ? 'var(--accent)' : 'var(--text)', fontWeight: form.is_featured ? 600 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <IconStar filled={form.is_featured} /> Recommandé (affiché sur l'accueil)
                                </span>
                            </label>

                            {/* Availability Toggle */}
                            <label style={{
                                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                                padding: '12px 16px', background: form.available !== false ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                border: form.available !== false ? '1px solid #10b981' : '1px solid #ef4444',
                                borderRadius: 8, transition: 'all 0.2s'
                            }}>
                                <input type="checkbox" checked={form.available !== false}
                                    onChange={e => setForm({ ...form, available: e.target.checked })}
                                    style={{ width: 18, height: 18, accentColor: '#10b981' }} />
                                <span style={{ color: form.available !== false ? '#10b981' : '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    {form.available !== false ? <IconCheck /> : <IconBan />}
                                    <span>{form.available !== false ? 'Disponible' : 'Indisponible'}</span>
                                </span>
                            </label>

                            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSubmit(); }} style={{
                                    flex: 1, padding: 14, background: 'var(--accent)', color: 'white',
                                    border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer'
                                }}>{editItem ? 'Modifier' : 'Ajouter'}</button>
                                <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowForm(false); }} style={{
                                    flex: 1, padding: 14, background: 'transparent',
                                    border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 8, cursor: 'pointer'
                                }}>Annuler</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Items Grid */}
            {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>
                    Aucun article dans le menu. Cliquez sur "Ajouter" pour commencer.
                </div>
            ) : (
                <div className="menu-grid">
                    {pagedItems.map(item => (
                        <div key={item.id} className="card">
                            <div className="thumb">
                                {item.image_url ? (
                                    <img src={item.image_url} alt={item.title} style={{ opacity: item.is_available !== false ? 1 : 0.5 }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', background: 'var(--bg)' }} />
                                )}
                            </div>
                            <h3>{item.title}</h3>
                            <p className="card-desc">{item.description}</p>
                            <div className="price">{item.price} DH</div>

                            <div className="actions" style={{ marginTop: 'auto' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                    <span style={{
                                        background: 'rgba(255,255,255,0.1)', padding: '4px 10px',
                                        borderRadius: 20, fontSize: 11, color: 'var(--muted)', textTransform: 'capitalize'
                                    }}>{item.category}</span>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleToggleAvailable(item); }} style={{
                                            padding: '8px 12px',
                                            background: item.is_available !== false ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                            border: item.is_available !== false ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(239,68,68,0.3)',
                                            color: item.is_available !== false ? '#10b981' : '#ef4444',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            whiteSpace: 'nowrap',
                                            minWidth: '110px'
                                        }} title={item.is_available !== false ? "Marquer comme indisponible" : "Marquer comme disponible"}>
                                            {item.is_available !== false ? <IconCheck /> : <IconBan />}
                                            <span>{item.is_available !== false ? 'Disponible' : 'Indisponible'}</span>
                                        </button>
                                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleToggleFeatured(item); }} style={{
                                            padding: '8px 12px',
                                            background: item.is_featured ? 'rgba(220, 20, 20, 0.1)' : 'transparent',
                                            border: `1px solid ${item.is_featured ? '#ef4444' : 'var(--border)'}`,
                                            color: item.is_featured ? '#ef4444' : 'var(--muted)',
                                            borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            transition: 'all 0.2s ease'
                                        }} title={item.is_featured ? "Retirer des recommandations" : "Ajouter aux recommandations"}>
                                            <IconStar filled={item.is_featured} />
                                        </button>
                                        <button type="button" onClick={(e) => { handleEdit(item, e); e.target.blur(); }} style={{
                                            padding: 8, background: 'transparent', border: '1px solid var(--border)',
                                            color: 'var(--text)', borderRadius: 6, cursor: 'pointer'
                                        }}><IconEdit /></button>
                                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(item); }} style={{
                                            padding: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                                            color: '#ef4444', borderRadius: 6, cursor: 'pointer'
                                        }}><IconTrash /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Recommendations Limit Modal */}
            {recModal.show && (
                <div className="rec-modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 10001, padding: 20
                }} onClick={() => setRecModal({ show: false, pendingItem: null })}>
                    <div className="rec-modal-content modal-content" style={{
                        background: 'linear-gradient(145deg, var(--card), var(--bg))',
                        borderRadius: 20, padding: 28, maxWidth: 420, width: '100%',
                        border: '2px solid var(--accent)', boxShadow: '0 25px 80px rgba(220, 20, 20, 0.25)'
                    }} onClick={e => e.stopPropagation()}>

                        {/* Header with Icon */}
                        <div style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div style={{
                                width: 60, height: 60, background: 'rgba(220, 20, 20, 0.15)',
                                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px', border: '2px solid var(--accent)', color: 'var(--accent)'
                            }}>
                                <IconStar filled />
                            </div>
                            <h3 style={{ color: 'var(--text)', margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>
                                Limite Atteinte
                            </h3>
                            <p style={{ color: 'var(--muted)', margin: 0, fontSize: 14, lineHeight: 1.5 }}>
                                Maximum <strong style={{ color: 'var(--accent)' }}>8 recommandations</strong> autorisées
                            </p>
                        </div>

                        {/* Info Box */}
                        <div style={{
                            background: 'rgba(220, 20, 20, 0.08)', border: '1px solid rgba(220, 20, 20, 0.2)',
                            borderRadius: 12, padding: 14, marginBottom: 20, textAlign: 'center'
                        }}>
                            <p style={{ color: 'var(--text)', margin: 0, fontSize: 14 }}>
                                Pour ajouter <strong style={{ color: 'var(--accent)' }}>{recModal.pendingItem?.title}</strong>,
                                <br />cliquez sur un plat ci-dessous pour le remplacer
                            </p>
                        </div>

                        {/* Featured Items List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '35vh', overflowY: 'auto', marginBottom: 20 }}>
                            {featuredItems.map(feat => (
                                <div key={feat.id} className="rec-modal-item" onClick={() => handleReplaceRec(feat)} style={{
                                    padding: 14, border: '1px solid var(--border)', borderRadius: 12,
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    background: 'var(--bg)', transition: 'all 0.2s ease'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{
                                            width: 40, height: 40, borderRadius: 8,
                                            background: feat.image_url ? `url(${feat.image_url}) center/cover` : 'var(--border)',
                                            flexShrink: 0
                                        }} />
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>{feat.title}</div>
                                            <div style={{ color: 'var(--muted)', fontSize: 12 }}>{feat.price} DH</div>
                                        </div>
                                    </div>
                                    <div style={{
                                        background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444',
                                        padding: '6px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600
                                    }}>
                                        Remplacer
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Cancel Button */}
                        <button onClick={() => setRecModal({ show: false, pendingItem: null })} style={{
                            width: '100%', padding: 14, background: 'transparent',
                            border: '1px solid var(--border)', borderRadius: 10, color: 'var(--muted)',
                            cursor: 'pointer', fontSize: 14, fontWeight: 500, transition: 'all 0.2s'
                        }}>Annuler</button>
                    </div>
                </div>
            )}

            {/* Pagination */}
            <PaginationControls
                currentPage={currentPage}
                totalPages={Math.ceil(filteredMenuItems.length / pageSize)}
                pageSize={pageSize}
                totalItems={filteredMenuItems.length}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                isLoading={loading}
            />
        </div>
    );
}




function ReservationsTab({ onShowConfirm }) {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const loadReservations = useCallback(async (page = currentPage, size = pageSize) => {
        setLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setReservations([]);
                return;
            }

            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('ReservationsTab: Loading page', page, 'range:', from, '-', to);

            const { data, error, count } = await supabase
                .from('reservations')
                .select('*', { count: 'estimated' })
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) {
                console.error('ReservationsTab error:', error);
                setReservations([]);
                return;
            }

            setReservations(data || []);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            if (IS_DEV) console.log('ReservationsTab: Loaded', data?.length, 'of', count, 'reservations');
        } catch (e) {
            if (IS_DEV) console.warn('ReservationsTab load:', e?.message || e);
            setReservations([]);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);

    useEffect(() => {
        loadReservations();
    }, [loadReservations]);

    const handlePageChange = (newPage) => setCurrentPage(newPage);
    const handlePageSizeChange = (newSize) => { setPageSize(newSize); setCurrentPage(1); };

    const handleStatusUpdate = (res, newStatus) => {
        onShowConfirm({
            title: 'Mettre à jour le statut',
            message: `Passer la réservation de ${res.name} à "${STATUS_CONFIG[newStatus]?.label || newStatus}" ?`,
            onConfirm: async () => {
                const result = await updateReservationStatus(res.id, newStatus);
                if (result.success) loadReservations();
            },
            danger: newStatus === 'cancelled'
        });
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <h3 style={{ color: 'var(--text)', margin: 0 }}>
                    Réservations <span style={{ color: 'var(--muted)', fontSize: 14 }}>({totalItems})</span>
                </h3>
                <button onClick={() => loadReservations()} className="btn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconRefresh /> Actualiser
                </button>
            </div>

            {/* Loading State */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Chargement...</div>
            ) : reservations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Aucune réservation trouvée</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {reservations.map(res => (
                        <div key={res.id} style={{
                            background: 'var(--card)', border: `1px solid ${res.status === 'confirmed' ? 'var(--accent)' : 'var(--border)'}`,
                            borderRadius: 12, padding: 16, display: 'flex', justifyContent: 'space-between',
                            alignItems: 'center', flexWrap: 'wrap', gap: 12
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                                    <div style={{ color: 'var(--text)', fontWeight: 600 }}>{res.name}</div>
                                    <span style={{
                                        fontSize: 11, padding: '2px 8px', borderRadius: 12,
                                        background: res.status === 'confirmed' ? '#10b981' : res.status === 'cancelled' ? '#ef4444' : '#f59e0b',
                                        color: '#fff'
                                    }}>
                                        {res.status === 'confirmed' ? 'Confirmé' : res.status === 'cancelled' ? 'Annulé' : 'En attente'}
                                    </span>
                                </div>
                                <div style={{ color: 'var(--muted)', fontSize: 13, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IconCalendar /> {res.date} à {res.time}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IconUsers /> {res.guests} pers.</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><IconPhone /> {res.phone}</span>
                                </div>
                                {res.notes && (
                                    <div style={{ marginTop: 6, fontSize: 13, color: 'var(--text)', fontStyle: 'italic', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: 6, display: 'inline-block' }}>
                                        "{res.notes}"
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: 8 }}>
                                {res.status === 'pending' && (
                                    <>
                                        <button onClick={() => handleStatusUpdate(res, 'confirmed')} style={{
                                            padding: '8px 12px', background: '#10b981', color: 'white', border: 'none',
                                            borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600
                                        }}>Accepter</button>
                                        <button onClick={() => handleStatusUpdate(res, 'cancelled')} style={{
                                            padding: '8px 12px', background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                                            border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 13
                                        }}>Refuser</button>
                                    </>
                                )}
                                {res.status === 'confirmed' && (
                                    <button onClick={() => handleStatusUpdate(res, 'cancelled')} style={{
                                        padding: '8px 12px', background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                                        border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 13
                                    }}>Annuler</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalItems={totalItems}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                isLoading={loading}
            />
        </div>
    );
}


function MessagesTab({ onShowConfirm }) {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const loadMessages = useCallback(async (page = currentPage, size = pageSize) => {
        setLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setMessages([]);
                return;
            }

            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('MessagesTab: Loading page', page, 'range:', from, '-', to);

            const { data, error, count } = await supabase
                .from('contact_messages')
                .select('*', { count: 'estimated' })
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) {
                console.error('MessagesTab error:', error);
                setMessages([]);
                return;
            }

            setMessages(data || []);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            if (IS_DEV) console.log('MessagesTab: Loaded', data?.length, 'of', count, 'messages');
        } catch (e) {
            if (IS_DEV) console.warn('MessagesTab load:', e?.message || e);
            setMessages([]);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);

    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    const handlePageChange = (newPage) => setCurrentPage(newPage);
    const handlePageSizeChange = (newSize) => { setPageSize(newSize); setCurrentPage(1); };

    const handleMarkRead = async (msg) => {
        const result = await markMessageRead(msg.id);
        if (result.success) loadMessages();
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <h3 style={{ color: 'var(--text)', margin: 0 }}>
                    Messages <span style={{ color: 'var(--muted)', fontSize: 14 }}>({totalItems})</span>
                </h3>
                <button onClick={() => loadMessages()} className="btn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconRefresh /> Actualiser
                </button>
            </div>

            {/* Loading State */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Chargement...</div>
            ) : messages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Aucun message reçu</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {messages.map(msg => (
                        <div key={msg.id} style={{
                            background: msg.is_read ? 'var(--card)' : 'rgba(220, 20, 20, 0.05)',
                            border: `1px solid ${msg.is_read ? 'var(--border)' : 'rgba(220, 20, 20, 0.3)'}`,
                            borderRadius: 12, padding: 16, position: 'relative'
                        }}>
                            {!msg.is_read && (
                                <div style={{
                                    position: 'absolute', top: 16, right: 16, width: 10, height: 10,
                                    background: 'var(--accent)', borderRadius: '50%'
                                }} title="Non lu" />
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                                <div>
                                    <div style={{ color: 'var(--text)', fontWeight: 600 }}>{msg.name}</div>
                                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>{msg.contact}</div>
                                </div>
                                <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                                    {timeAgo(msg.created_at)}
                                </div>
                            </div>

                            <p style={{ color: 'var(--text)', fontSize: 14, lineHeight: 1.5, margin: '8px 0 16px', whiteSpace: 'pre-wrap' }}>
                                {msg.message}
                            </p>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                                {!msg.is_read && (
                                    <button onClick={() => handleMarkRead(msg)} style={{
                                        padding: '6px 12px', background: 'var(--card)', border: '1px solid var(--border)',
                                        color: 'var(--text)', borderRadius: 8, cursor: 'pointer', fontSize: 13
                                    }}>Marquer comme lu</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalItems={totalItems}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                isLoading={loading}
            />
        </div>
    );
}


export default function AdminDashboard() {
    const { profile, sessionReady } = useAuth();
    const userRole = profile?.role || 'equipier';

    // Audio Notification State & Refs
    const audioRef = React.useRef(null);
    const lastProcessedOrderRef = React.useRef(null);

    const [soundEnabled, setSoundEnabled] = useState(true); // Default Sound ON per user request

    // Initialize Audio
    useEffect(() => {
        audioRef.current = new Audio(NOTIFICATION_SOUND_URL);
        audioRef.current.preload = 'auto'; // Load immediately

        // Silent unlock implementation
        const unlock = () => {
            if (audioRef.current && !soundEnabled) {
                // We just need to touch the audio context
                // We won't play sound here to respect user peace, just be ready
                // Interaction has happened.
            }
        };
        document.addEventListener('click', unlock, { once: true });
        return () => document.removeEventListener('click', unlock);
    }, [soundEnabled]);

    const toggleSound = () => {
        if (!soundEnabled) {
            // Enable Sound
            if (audioRef.current) {
                // Play to unlock audio context and confirm it works
                audioRef.current.currentTime = 0;
                audioRef.current.play()
                    .then(() => {
                        // Success - sound plays
                        setSoundEnabled(true);
                        toast.success('Son activé', { icon: <IconVolume /> });
                    })
                    .catch(error => {
                        console.error("Audio unlock failed:", error);
                        if (error.name === 'NotSupportedError') {
                            toast.error("Format audio non supporté.");
                        } else {
                            toast.error("Impossible d'activer le son. Réessayez.");
                        }
                    });
            } else {
                toast.error("Audio non initialisé.");
            }
        } else {
            // Disable Sound
            setSoundEnabled(false);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
            toast('Son désactivé', { icon: <IconMute /> });
        }
    };

    if (IS_DEV) console.log('AdminDashboard: Profile:', profile);
    if (IS_DEV) console.log('AdminDashboard: UserRole:', userRole);

    const canManageMenu = ['admin', 'manager', 'gerant'].includes(userRole);
    const canManageUsers = ['admin'].includes(userRole);

    if (IS_DEV) console.log('AdminDashboard: Permissions:', { canManageMenu, canManageUsers });

    // Reservations and Messages access (Manager and Admin)
    const canManageReservations = ['admin', 'manager', 'gerant', 'equipier'].includes(userRole);
    const canManageMessages = ['admin', 'manager', 'gerant'].includes(userRole);

    const [activeTab, setActiveTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('all'); // 'all', 'pending', 'preparing', 'delivered', 'cancelled'
    const [dateFilterType, setDateFilterType] = useState('today'); // Default to TODAY per user request
    const [customDate, setCustomDate] = useState('');
    const [searchTerm, setSearchTerm] = useState(''); // Search state (Orders)
    const [isLoading, setIsLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null, danger: false });
    const [selectedOrderForPrint, setSelectedOrderForPrint] = useState(null);

    // Pagination state - read from URL on init
    const location = useLocation();
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(location.search);
    const [currentPage, setCurrentPage] = useState(Number(urlParams.get('page')) || 1);
    const [pageSize, setPageSize] = useState(Number(urlParams.get('pageSize')) || 20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Load orders: Server-Side Filtering
    const loadOrders = useCallback(async (page = currentPage, size = pageSize, currentFilter = filter, currentSearch = searchTerm, dateType = dateFilterType, dateValue = customDate) => {
        setIsLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setOrders([]);
                return false;
            }

            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('AdminDashboard: Fetching orders', { page, size, filter: currentFilter, dateType, dateValue });

            // Start query
            let query = supabase
                .from('orders')
                .select('*', { count: 'estimated' })
                .order('created_at', { ascending: false });

            // 1. Apply Status Filter
            if (currentFilter !== 'all') {
                query = query.eq('status', currentFilter);
            }

            // 2. Apply Date Filter
            const now = new Date();
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

            if (dateType === 'today') {
                query = query.gte('created_at', startOfDay.toISOString());
            } else if (dateType === 'week') {
                const firstDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay())); // Sunday
                firstDayOfWeek.setHours(0, 0, 0, 0);
                query = query.gte('created_at', firstDayOfWeek.toISOString());
            } else if (dateType === 'month') {
                const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                query = query.gte('created_at', firstDayOfMonth.toISOString());
            } else if (dateType === 'year') {
                const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
                query = query.gte('created_at', firstDayOfYear.toISOString());
            } else if (dateType === 'custom' && dateValue) {
                // Specific date (full 24h range)
                const start = new Date(dateValue);
                start.setHours(0, 0, 0, 0);
                const end = new Date(dateValue);
                end.setHours(23, 59, 59, 999);
                query = query.gte('created_at', start.toISOString()).lte('created_at', end.toISOString());
            }

            // 3. Apply Search (SERVER SIDE)
            if (currentSearch && currentSearch.trim()) {
                const term = currentSearch.trim();
                query = query.or(`order_number.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%`);
            }

            // 4. Pagination
            query = query.range(from, to);

            const { data, error, count } = await query;

            if (error) {
                console.error('AdminDashboard: Supabase error:', error);
                toast.error("Erreur de chargement.");
                return false;
            }

            setOrders(data || []);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            return true;
        } catch (e) {
            console.error('AdminDashboard loadOrders exception:', e);
            toast.error("Erreur technique.");
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, pageSize, filter, searchTerm, dateFilterType, customDate]);

    // Handle page change with URL sync
    const handlePageChange = useCallback((newPage) => {
        setCurrentPage(newPage);
        // FIX: Removed window.scrollTo to prevent unwanted jumping to footer/top
        const url = new URL(window.location.href);
        url.searchParams.set('page', newPage);
        navigate(url.pathname + url.search, { replace: true });
    }, [navigate]);

    // Handle page size change with URL sync
    const handlePageSizeChange = useCallback((newSize) => {
        setPageSize(newSize);
        setCurrentPage(1); // Reset to page 1 when changing size
        const url = new URL(window.location.href);
        url.searchParams.set('pageSize', newSize);
        url.searchParams.set('page', '1');
        navigate(url.pathname + url.search, { replace: true });
    }, [navigate]);


    // Trigger load on change
    useEffect(() => {
        if (sessionReady) {
            loadOrders(currentPage, pageSize, filter, searchTerm, dateFilterType, customDate);
        }
    }, [sessionReady, currentPage, pageSize, filter, searchTerm, dateFilterType, customDate, loadOrders]);

    // Handle filter change (reset page)
    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentPage(1);
    };

    const handleSearchChange = (term) => {
        setSearchTerm(term);
        // Debounce could be good, but for now reset page is main thing
        setCurrentPage(1);
    };

    // Load orders when session is ready and managing subscriptions
    // (Consolidated with above useEffect for loading)
    useEffect(() => {
        // Subscription logic
        let subscription = null;
        if (sessionReady && isSupabaseConfigured()) {
            subscription = subscribeToOrders((payload) => {
                // Logic for new orders (sound/toast)
                if (payload.eventType === 'INSERT') {
                    const newOrder = payload.new;
                    if (lastProcessedOrderRef.current === newOrder.id) return;
                    lastProcessedOrderRef.current = newOrder.id;

                    toast.success(`Nouvelle commande #${newOrder.order_number || ''}!`, {
                        duration: 6000,
                        position: 'top-center',
                        style: { border: '2px solid #3b82f6', padding: '16px', fontWeight: 'bold' }
                    });

                    if (soundEnabled && audioRef.current) {
                        audioRef.current.currentTime = 0;
                        audioRef.current.play().catch(e => console.warn(e));
                    }
                }
                // Reload with current state
                // Note: refs might be needed if closure is stale, but we rely on simple reload for now.
                // Or better:
                loadOrders(currentPage, pageSize, filter, searchTerm, dateFilterType, customDate);
            });
        }
        return () => {
            if (subscription) subscription.unsubscribe();
        };
    }, [sessionReady, currentPage, pageSize, filter, searchTerm, loadOrders, soundEnabled, dateFilterType, customDate]);

    // Handle status change
    const handleStatusChange = async (orderId, newStatus) => {
        const result = await updateOrderStatus(orderId, newStatus);
        if (result.success) {
            loadOrders(currentPage, pageSize, filter, searchTerm, dateFilterType, customDate);
        }
        return result;
    };

    // Show confirmation modal
    const showConfirm = (config) => {
        setConfirmModal({
            show: true,
            title: config.title,
            message: config.message,
            onConfirm: config.onConfirm,
            danger: config.danger || false
        });
    };

    // Handle blacklist (REMOVED or kept just in case function signature is needed, but we removed button)
    // We can remove it or leave as stub.
    // Stats
    /* const stats = { ... } (Removed unused stats to fix lint warning) */

    // Filter logic is now server-side, but if we need local filtering:

    /*    const filteredOrders = orders.filter(o => {
            const isToday = new Date(o.created_at).toDateString() === new Date().toDateString();
    
            // 1. Filter by Status / Date
            if (filter === 'today') {
                if (!isToday) return false;
            } else if (filter !== 'all' && o.status !== filter) return false;
    
            // 2. Filter by Search (Order #, Name, Phone)
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                const orderNum = (o.order_number || '').toLowerCase();
                const name = (o.customer_name || '').toLowerCase();
                const phone = (o.customer_phone || '').toLowerCase();
                return orderNum.includes(term) || name.includes(term) || phone.includes(term);
            }
    
            return true;
        }); */

    return (
        <div className="container admin-dashboard" style={{ paddingTop: 40, paddingBottom: 60, minHeight: '80vh' }}>
            {/* Confirmation Modal */}
            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal({ show: false })}
                danger={confirmModal.danger}
            />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <h2 style={{ color: 'var(--text)', margin: 0 }}>
                            <span>Tableau de</span> <span style={{ color: 'var(--accent)' }}>Bord</span>
                        </h2>
                        <span style={{
                            background: ROLE_CONFIG[userRole]?.color || '#6b7280',
                            color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600
                        }}>
                            {ROLE_CONFIG[userRole]?.label || userRole}
                        </span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: 14 }}>Gestion complète de votre restaurant</p>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <button
                        onClick={toggleSound}
                        className="btn"
                        title={soundEnabled ? "Couper le son" : "Activer le son"}
                        style={{
                            background: soundEnabled ? 'rgba(59, 130, 246, 0.1)' : 'var(--card)',
                            color: soundEnabled ? 'var(--accent)' : 'var(--muted)',
                            border: `1px solid ${soundEnabled ? 'var(--accent)' : 'var(--border)'}`,
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '8px 16px',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {soundEnabled ? <IconVolume /> : <IconMute />}
                        <span>{soundEnabled ? 'Son activé' : 'Son coupé'}</span>
                    </button>
                    <Link to="/" className="btn" style={{ textDecoration: 'none' }}>Retour au Site</Link>
                </div>
            </div>

            {/* Analytics Section moved to Tab */}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 8 }}>
                {[
                    { id: 'orders', label: 'Commandes', icon: <IconOrder />, show: true },
                    { id: 'stats', label: 'Statistiques', icon: <IconChart />, show: (userRole === 'admin' || userRole === 'manager' || userRole === 'gerant') },
                    { id: 'reservations', label: 'Réservations', icon: <IconClock />, show: canManageReservations },
                    { id: 'messages', label: 'Messages', icon: <IconEmail />, show: canManageMessages },
                    { id: 'users', label: 'Utilisateurs', icon: <IconUsers />, show: canManageUsers },
                    { id: 'menu', label: 'Menu', icon: <IconMenu />, show: canManageMenu }
                ].filter(t => t.show).map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                        padding: '12px 20px', background: activeTab === tab.id ? 'var(--accent)' : 'var(--card)',
                        color: activeTab === tab.id ? '#fff' : 'var(--text)', border: '1px solid var(--border)',
                        borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                        fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap'
                    }}>
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Statistics Tab */}
            {activeTab === 'stats' && (userRole === 'admin' || userRole === 'manager' || userRole === 'gerant') && (
                <AnalyticsSection />
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
                <>
                    {/* Stats (Keep existing stats visual if it relies on 'stats' variable from lines 1839 (which I need to check if we broke)) 
                        Wait, lines 1839 calculate stats from 'orders'. If 'orders' is now paginated/filtered, these stats are WRONG. 
                        They show only stats for the CURRENT PAGE. 
                        We should hide them or fetch real stats. 
                        For now, let's keep them but know they are "Page Stats". 
                        Or better, remove them to avoid confusion and rely on the Statistics Tab. 
                        User asked for overhaul. Let's remove them from this view to clean up.
                    */}

                    {/* Filter, Refresh & Search */}
                    <div style={{ marginBottom: 20 }}>
                        {/* Search Bar */}
                        <div style={{ marginBottom: 16 }}>
                            <input
                                type="text"
                                placeholder="Recherche rapide (N° commande, nom ou téléphone)..."
                                value={searchTerm}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                style={{
                                    width: '100%', padding: '16px', borderRadius: 12,
                                    background: 'var(--card)', border: '1px solid var(--border)',
                                    color: 'var(--text)', fontSize: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                                {/* Unified Filter Row (Date Shortcuts + Status) & Custom Date */}
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>

                                    {/* 1. Quick Date Filters (Button style) */}
                                    <button onClick={() => { setDateFilterType('today'); setFilter('all'); setCurrentPage(1); }} style={{
                                        padding: '8px 16px', background: dateFilterType === 'today' ? 'var(--accent)' : 'var(--card)',
                                        color: dateFilterType === 'today' ? '#fff' : 'var(--muted)',
                                        border: dateFilterType === 'today' ? 'none' : '1px solid var(--border)',
                                        borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
                                        boxShadow: dateFilterType === 'today' ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                                        transition: 'all 0.2s'
                                    }}>
                                        AUJOURD'HUI
                                    </button>

                                    <button onClick={() => { setDateFilterType('all'); setFilter('all'); setCurrentPage(1); }} style={{
                                        padding: '8px 16px', background: dateFilterType === 'all' ? 'var(--text)' : 'var(--card)', // Dark/Light contrast
                                        color: dateFilterType === 'all' ? 'var(--bg)' : 'var(--muted)', // Inverse text
                                        border: dateFilterType === 'all' ? 'none' : '1px solid var(--border)',
                                        borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
                                        boxShadow: dateFilterType === 'all' ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                                        transition: 'all 0.2s'
                                    }}>
                                        TOUT LE TEMPS
                                    </button>

                                    {/* Separator */}
                                    <div style={{ width: 1, height: 24, background: 'var(--border)', margin: '0 4px' }}></div>

                                    {/* 2. Status Filters - Removed 'all' (Tous Status) per user request as it is default */}
                                    {['pending', 'preparing', 'delivering', 'delivered', 'cancelled'].map(status => {
                                        const isActive = filter === status;
                                        // Custom colors for Active State
                                        // 'all' uses distinct dark color (or light in dark mode)
                                        // 'pending' (Nouveau) -> Red
                                        // 'delivered' -> Green
                                        // 'cancelled' -> Grey
                                        const activeColors = {
                                            all: 'var(--text)',
                                            pending: '#ef4444',
                                            preparing: '#f59e0b',
                                            delivering: '#3b82f6',
                                            delivered: '#10b981',
                                            cancelled: '#6b7280'
                                        };

                                        const labels = { all: "TOUS STATUTS", pending: "NOUVEAU", preparing: "EN CUISINE", delivering: "EN ROUTE", delivered: "LIVRÉ", cancelled: "ANNULÉ" };

                                        // Text color logic: for 'all', if bg is white, text black. If bg black, text white.
                                        // We use var(--bg) for text on var(--text) background to ensure contrast.
                                        const textColor = isActive ? (status === 'all' ? 'var(--bg)' : '#fff') : 'var(--muted)';

                                        return (
                                            <button key={status} onClick={() => handleFilterChange(status)} style={{
                                                padding: '8px 16px', background: isActive ? activeColors[status] : 'var(--card)',
                                                color: textColor, border: isActive ? 'none' : '1px solid var(--border)',
                                                borderRadius: 20, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
                                                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                                                transition: 'all 0.2s'
                                            }}>
                                                {labels[status]}
                                            </button>
                                        );
                                    })}

                                    {/* 3. Custom Date Toggle (Icon Button) */}
                                    <button onClick={() => setDateFilterType(dateFilterType === 'custom' ? 'today' : 'custom')} style={{
                                        padding: '8px', background: dateFilterType === 'custom' ? 'var(--card)' : 'transparent',
                                        color: dateFilterType === 'custom' ? 'var(--accent)' : 'var(--muted)',
                                        border: '1px solid var(--border)', borderRadius: '50%', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }} title="Choisir une date">
                                        <IconCalendar />
                                    </button>
                                </div>

                                {/* Custom Date Input Panel (Only visible if type is custom) */}
                                {dateFilterType === 'custom' && (
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', animation: 'fadeIn 0.2s ease' }}>
                                        <input
                                            type="date"
                                            value={customDate}
                                            onChange={(e) => setCustomDate(e.target.value)}
                                            style={{
                                                padding: '8px 12px', background: 'var(--card)', color: 'var(--text)',
                                                border: '1px solid var(--border)', borderRadius: 8, fontSize: 13
                                            }}
                                        />
                                        <button onClick={() => { setCurrentPage(1); loadOrders(1, pageSize, filter, searchTerm, 'custom', customDate); }} style={{
                                            padding: '8px 16px', background: 'var(--accent)', color: '#fff',
                                            border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13
                                        }}>
                                            Appliquer
                                        </button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>

                    {/* Orders List */}
                    {orders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
                            {isLoading ? (
                                'Chargement...'
                            ) : (
                                <>
                                    <p style={{ marginBottom: 16 }}>Aucune commande trouvée.</p>
                                    <button onClick={() => loadOrders(currentPage, pageSize, filter, searchTerm)} className="btn primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                        <IconRefresh /> Actualiser
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {orders.map(order => (
                                <OrderCard
                                    key={order.id}
                                    order={order}
                                    onStatusChange={handleStatusChange}
                                    onShowConfirm={showConfirm}
                                    onPrint={(o) => {
                                        setSelectedOrderForPrint(o);
                                        setTimeout(() => window.print(), 0);
                                    }}
                                />
                            ))}
                        </div>
                    )}

                    {/* Pagination Controls */}
                    <PaginationControls
                        currentPage={currentPage}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        totalItems={totalItems}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                        isLoading={isLoading}
                    />
                </>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && canManageUsers && <UsersTab onShowConfirm={showConfirm} />}

            {/* Menu Tab */}
            {activeTab === 'menu' && canManageMenu && <MenuTab onShowConfirm={showConfirm} />}

            {/* Reservations Tab */}
            {activeTab === 'reservations' && canManageReservations && <ReservationsTab onShowConfirm={showConfirm} />}

            {/* Messages Tab */}
            {activeTab === 'messages' && canManageMessages && <MessagesTab onShowConfirm={showConfirm} />}

            <Toaster position="top-right" />

            {selectedOrderForPrint && typeof document !== 'undefined' && document.body
                ? createPortal(<OrderReceipt order={selectedOrderForPrint} />, document.body)
                : null}
        </div>
    );
}
