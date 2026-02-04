/*
  Admin Dashboard for Coq Magic
  Full-featured dashboard with Orders, Users, and Menu management
*/

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import PaginationControls from './PaginationControls';
import toast, { Toaster } from 'react-hot-toast';
import {
    supabase,
    updateOrderStatus,
    setCustomerBlacklist,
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

const IS_DEV = process.env.NODE_ENV !== 'production';

// 🎵 SON DE NOTIFICATION
// Fichier personnalisé par l'utilisateur
const NOTIFICATION_SOUND_URL = "/new-notification-014-363678.mp3";

// Inject responsive CSS for mobile dashboard
const DASHBOARD_CSS = `
/* Base Dashboard Styles */
.admin-dashboard { padding: 12px; max-width: 100%; overflow-x: hidden; }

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
    transition: border-color 0.2s, box-shadow 0.2s !important;
}
.admin-dashboard input:focus,
.admin-dashboard select:focus,
.admin-dashboard textarea:focus {
    outline: none !important;
    border-color: var(--accent) !important;
    box-shadow: 0 0 0 3px rgba(220, 20, 20, 0.1) !important;
}
.admin-dashboard select,
.admin-dashboard .admin-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='%23999' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") !important;
    background-repeat: no-repeat !important;
    background-position: right 14px center !important;
    padding-right: 40px !important;
    cursor: pointer !important;
    min-height: 44px !important;
    border-radius: 10px !important;
}
.admin-dashboard select option,
.admin-dashboard .admin-select option {
    background: var(--card) !important;
    color: var(--text) !important;
    padding: 12px !important;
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
        border-radius: 12px !important;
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
    const style = document.createElement('style');
    style.id = 'admin-dashboard-styles';
    style.textContent = DASHBOARD_CSS;
    document.head.appendChild(style);
}

// ============== ICONS ==============
const IconRefresh = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>;
const IconCheck = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const IconX = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
const IconPhone = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
const IconLocation = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>;
const IconBan = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>;
const IconClock = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const IconUsers = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
const IconMenu = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>;
const IconOrder = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>;
const IconStar = ({ filled }) => <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;
const IconCalendar = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
const IconPlus = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const IconEdit = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>;
const IconTrash = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>;
const IconWhatsApp = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>;
const IconEmail = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
const IconChart = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
const IconVolume = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>;
const IconMute = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>;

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

// ============== CONFIRMATION MODAL ==============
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

// ============== ORDER CARD ==============
function OrderCard({ order, onStatusChange, onBlacklist, onShowConfirm }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;

    const handleAdvanceStatus = () => {
        if (statusConfig.next) {
            const nextLabel = STATUS_CONFIG[statusConfig.next]?.label || statusConfig.next;
            onShowConfirm({
                title: 'Avancer le statut',
                message: `Passer la commande au statut "${nextLabel}" ? `,
                onConfirm: async () => {
                    if (IS_DEV) console.log('Advancing order', order.id, 'to', statusConfig.next);
                    const result = await onStatusChange(order.id, statusConfig.next);
                    if (IS_DEV) console.log('Status change result:', result);
                    if (!result?.success) {
                        alert('Erreur: ' + (result?.error || 'Échec de la mise à jour'));
                    }
                },
                danger: false
            });
        }
    };

    const handleCancel = () => {
        onShowConfirm({
            title: 'Annuler la commande',
            message: 'Êtes-vous sûr de vouloir annuler cette commande ? Cette action est irréversible.',
            onConfirm: async () => {
                if (IS_DEV) console.log('Cancelling order', order.id);
                const result = await onStatusChange(order.id, 'cancelled');
                if (IS_DEV) console.log('Cancel result:', result);
                if (!result?.success) {
                    alert('Erreur: ' + (result?.error || 'Échec de l\'annulation'));
                }
            },
            danger: true
        });
    };

    const handleBlacklist = () => {
        onShowConfirm({
            title: 'Bloquer ce client',
            message: `Le numéro ${order.customer_phone} sera blacklisté et ne pourra plus commander.`,
            onConfirm: async () => {
                if (IS_DEV) console.log('Blacklisting', order.customer_phone);
                const result = await onBlacklist(order.customer_phone, true);
                if (IS_DEV) console.log('Blacklist result:', result);
                if (!result?.success) {
                    alert('Erreur: ' + (result?.error || 'Échec du blocage'));
                }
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

    return (
        <div className="order-card" style={{
            background: 'var(--card)', border: `2px solid ${order.status === 'pending' ? statusConfig.color : 'var(--border)'}`,
            borderRadius: 16, overflow: 'hidden', transition: 'all 0.3s'
        }}>
            {/* Header */}
            <div className="mobile-card" style={{ padding: 16, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                onClick={() => setIsExpanded(!isExpanded)}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <span style={{
                            background: statusConfig.color, color: '#fff', padding: '4px 10px',
                            borderRadius: 20, fontSize: 12, fontWeight: 600
                        }}>{statusConfig.label}</span>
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
                    <h4 style={{ color: 'var(--text)', margin: '0 0 4px', fontSize: 16 }}>{order.customer_name || 'Client'}</h4>
                    <div style={{ color: 'var(--muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <IconPhone /> {order.customer_phone}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--accent)', fontSize: 20, fontWeight: 700 }}>{order.total ?? 0} DH</div>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>{order.items?.length || 0} article(s)</div>
                </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
                    {/* Address */}
                    <div style={{ padding: '12px 0', display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--muted)', fontSize: 13 }}>
                        <IconLocation />
                        <div>
                            <div>{order.delivery_address || 'Adresse non spécifiée'}</div>
                            {order.delivery_zone && (
                                <div style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>
                                    Zone: <strong>{order.delivery_zone}</strong>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Customer Notes */}
                    {order.notes && (
                        <div style={{
                            background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)',
                            borderRadius: 8, padding: '10px 12px', marginBottom: 12, fontSize: 13, color: '#f59e0b'
                        }}>
                            <strong>Instructions:</strong> {order.notes}
                        </div>
                    )}

                    {/* Items */}
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: 12, marginBottom: 16 }}>
                        {(order.items || []).map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13 }}>
                                <span style={{ color: 'var(--text)' }}>{item.qty}x {item.title || item.name}</span>
                                <span style={{ color: 'var(--muted)' }}>{(item.price || 0) * (item.qty || 1)} DH</span>
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="order-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {statusConfig.next && (
                            <button type="button" onClick={handleAdvanceStatus} style={{
                                flex: 1, minWidth: 120, padding: '12px 16px', background: statusConfig.color,
                                color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                fontWeight: 600, fontSize: 14
                            }}>
                                <IconCheck />
                                {statusConfig.next === 'confirmed' ? 'Confirmer' :
                                    statusConfig.next === 'preparing' ? 'En préparation' :
                                        statusConfig.next === 'ready' ? 'Prêt' :
                                            statusConfig.next === 'delivering' ? 'En livraison' :
                                                statusConfig.next === 'delivered' ? 'Livré' : statusConfig.next}
                            </button>
                        )}

                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                            <button type="button" onClick={handleCancel} style={{
                                padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444',
                                borderRadius: 8, cursor: 'pointer', display: 'flex',
                                alignItems: 'center', gap: 8, fontSize: 14
                            }}>
                                <IconX /> Annuler
                            </button>
                        )}

                        <button type="button" onClick={handleBlacklist} title="Bloquer ce client" style={{
                            padding: '12px 16px', background: 'transparent', border: '1px solid var(--border)',
                            color: 'var(--muted)', borderRadius: 8, cursor: 'pointer'
                        }}>
                            <IconBan />
                        </button>

                        <a href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer" style={{
                            padding: '12px 16px', background: 'rgba(37, 211, 102, 0.1)',
                            border: '1px solid rgba(37, 211, 102, 0.3)', color: '#25d366',
                            borderRadius: 8, textDecoration: 'none', display: 'flex',
                            alignItems: 'center', gap: 8, fontSize: 14
                        }}>
                            <IconWhatsApp /> WhatsApp
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}

// ============== USERS TAB ==============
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
                <select
                    className="admin-select"
                    value={roleFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    style={{
                        padding: '12px 40px 12px 16px', background: 'var(--card)', color: 'var(--text)',
                        border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, minWidth: 200, minHeight: 44
                    }}
                >
                    <option value="staff">Staff</option>
                    <option value="clients">Clients</option>
                    <option value="all">Tous les utilisateurs</option>
                </select>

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
            {loading ? (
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

// ============== MENU TAB ==============
function MenuTab({ onShowConfirm }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [form, setForm] = useState({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false });
    const [recModal, setRecModal] = useState({ show: false, pendingItem: null });
    const [featuredItems, setFeaturedItems] = useState([]);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);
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

            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('MenuTab: Loading page', page, 'range:', from, '-', to);

            const { data, error, count } = await supabase
                .from('menu_items')
                .select('*', { count: 'estimated' })
                .order('category', { ascending: true })
                .order('title', { ascending: true })
                .range(from, to);

            if (error) {
                console.error('MenuTab error:', error);
                setItems([]);
                return;
            }

            setItems(data || []);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            fetchFeaturedItems();

            if (IS_DEV) console.log('MenuTab: Loaded', data?.length, 'of', count, 'items');
        } catch (e) {
            console.error('MenuTab exception:', e);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, fetchFeaturedItems]);

    useEffect(() => {
        loadMenu();
    }, [loadMenu]);

    useEffect(() => {
        fetchFeaturedItems();
    }, [fetchFeaturedItems]);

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
            setForm({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false });
            loadMenu();
        }
    };

    const handleEdit = (item) => {
        setEditItem(item);
        setForm({
            title: item.title,
            description: item.description || '',
            price: item.price.toString(),
            category: item.category,
            image_url: item.image_url || '',
            is_featured: item.is_featured || false
        });
        setShowForm(true);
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

    const handleToggleFeatured = async (item) => {
        if (item.is_featured) {
            // Unfeature is always allowed
            const result = await updateMenuItem(item.id, { is_featured: false });
            if (result.success) {
                fetchFeaturedItems();
                loadMenu();
            }
        } else {
            // Feature check limit
            const currentFeatured = await fetchFeaturedItems();
            if (currentFeatured.length >= 8) {
                setRecModal({ show: true, pendingItem: item });
            } else {
                const result = await updateMenuItem(item.id, { is_featured: true });
                if (result.success) {
                    fetchFeaturedItems();
                    loadMenu();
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
                    <button type="button" onClick={(e) => { e.preventDefault(); setEditItem(null); setForm({ title: '', description: '', price: '', category: '', image_url: '', is_featured: false }); setShowForm(true); }}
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
                            <select className="admin-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 15 }}>
                                <option value="">Catégorie *</option>
                                <option value="grillade">Grillade</option>
                                <option value="poulet">Poulet</option>
                                <option value="salade">Salade</option>
                                <option value="accompagnement">Accompagnement</option>
                                <option value="menu">Menu</option>
                                <option value="boissons">Boissons</option>
                                <option value="jus">Jus</option>
                            </select>
                            <input placeholder="URL de l'image" value={form.image_url}
                                onChange={e => setForm({ ...form, image_url: e.target.value })}
                                style={{ padding: 14, background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 15 }} />

                            {/* Featured Toggle */}
                            <label style={{
                                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                                padding: '12px 16px', background: form.is_featured ? 'rgba(220,20,20,0.15)' : 'var(--bg)',
                                border: form.is_featured ? '2px solid var(--accent)' : '1px solid var(--border)',
                                borderRadius: 8, transition: 'all 0.2s'
                            }}>
                                <input type="checkbox" checked={form.is_featured}
                                    onChange={e => setForm({ ...form, is_featured: e.target.checked })}
                                    style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
                                <span style={{ color: form.is_featured ? 'var(--accent)' : 'var(--text)', fontWeight: form.is_featured ? 600 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <IconStar filled={form.is_featured} /> Recommandé (affiché sur la page d'accueil)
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
                    {items.map(item => (
                        <div key={item.id} className="card">
                            <div className="thumb">
                                {item.image_url ? (
                                    <img src={item.image_url} alt={item.title} style={{ opacity: item.is_available ? 1 : 0.5 }} />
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
                                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleToggleFeatured(item); }} style={{
                                            padding: 8, background: item.is_featured ? 'rgba(220, 20, 20, 0.15)' : 'transparent',
                                            border: `2px solid ${item.is_featured ? 'var(--accent)' : 'var(--border)'}`,
                                            color: item.is_featured ? 'var(--accent)' : 'var(--muted)',
                                            borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            transition: 'all 0.2s ease'
                                        }} title={item.is_featured ? "Retirer des recommandations" : "Ajouter aux recommandations"}>
                                            <IconStar filled={item.is_featured} />
                                        </button>
                                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleEdit(item); }} style={{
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

// ============== STATS CARD ==============
function StatsCard({ title, value, color, icon }) {
    return (
        <div style={{
            background: 'var(--card)', border: '2px solid var(--border)', borderRadius: 16,
            padding: 20, display: 'flex', alignItems: 'center', gap: 16
        }}>
            <div style={{
                width: 48, height: 48, background: `${color}20`, borderRadius: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color
            }}>{icon}</div>
            <div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>{title}</div>
                <div style={{ color: 'var(--text)', fontSize: 28, fontWeight: 800 }}>{value}</div>
            </div>
        </div>
    );
}

// ============== RESERVATIONS TAB ==============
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

// ============== MESSAGES TAB ==============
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

// ============== MAIN DASHBOARD ==============
export default function AdminDashboard() {
    const { profile, sessionReady } = useAuth();
    const userRole = profile?.role || 'equipier';

    // Audio Notification State & Refs
    const audioRef = React.useRef(null);
    const lastProcessedOrderRef = React.useRef(null);
    const [soundEnabled, setSoundEnabled] = useState(false);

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
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState(''); // Search state
    const [isLoading, setIsLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null, danger: false });

    // Pagination state - read from URL on init
    const location = useLocation();
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(location.search);
    const [currentPage, setCurrentPage] = useState(Number(urlParams.get('page')) || 1);
    const [pageSize, setPageSize] = useState(Number(urlParams.get('pageSize')) || 20);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Load orders: Paginated Supabase call with .range()
    const loadOrders = useCallback(async (page = currentPage, size = pageSize) => {
        setIsLoading(true);
        try {
            if (!isSupabaseConfigured()) {
                setOrders([]);
                return false;
            }

            // Calculate range (0-indexed, inclusive)
            const from = (page - 1) * size;
            const to = (page * size) - 1;

            if (IS_DEV) console.log('AdminDashboard: Fetching orders page', page, 'range:', from, '-', to);

            // Paginated Supabase call with count
            const { data, error, count } = await supabase
                .from('orders')
                .select('*', { count: 'estimated' })
                .order('created_at', { ascending: false })
                .range(from, to);

            // DEBUG: Log raw response
            if (IS_DEV) console.log('AdminDashboard DEBUG:', {
                page,
                pageSize: size,
                data_count: data?.length ?? 'null',
                count: count ?? 'null',
                from,
                to
            });

            if (error) {
                console.error('AdminDashboard: Supabase error:', error);
                toast.error("Erreur de chargement. Veuillez réessayer.");
                // Keep existing data instead of clearing
                return false;
            }

            if (data === null) {
                console.error('AdminDashboard: Data is null (possible RLS issue)');
                toast.error("Erreur de chargement des données.");
                // Keep existing data
                return false;
            }

            // Update state
            setOrders(data);
            setTotalItems(count || 0);
            setTotalPages(count ? Math.ceil(count / size) : 1);

            if (IS_DEV) console.log('AdminDashboard: Loaded', data.length, 'of', count, 'total orders');
            return true;
        } catch (e) {
            console.error('AdminDashboard loadOrders exception:', e);
            toast.error("Erreur technique lors du chargement.");
            // Keep existing data
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, pageSize]);

    // Handle page change with URL sync
    const handlePageChange = useCallback((newPage) => {
        setCurrentPage(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top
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

    // Load orders when session is ready and managing subscriptions
    useEffect(() => {
        if (!sessionReady) {
            if (IS_DEV) console.log('AdminDashboard: Waiting for session...');
            return;
        }

        if (IS_DEV) console.log('AdminDashboard: Session ready, loading data...');

        // Load orders first
        loadOrders();

        // Start realtime subscription
        let subscription = null;
        if (isSupabaseConfigured()) {
            subscription = subscribeToOrders((payload) => {
                // If it's a new order (INSERT), play sound and show toast
                if (payload.eventType === 'INSERT') {
                    const newOrder = payload.new;

                    // Prevent duplicate notification for same orderID (if reconnect happens)
                    if (lastProcessedOrderRef.current === newOrder.id) return;
                    lastProcessedOrderRef.current = newOrder.id;

                    if (IS_DEV) console.log(' New Order Received:', newOrder.order_number);

                    // Show Toast
                    toast.success(`Nouvelle commande #${newOrder.order_number || ''}!`, {
                        duration: 6000,
                        position: 'top-center',
                        style: {
                            border: '2px solid #3b82f6',
                            padding: '16px',
                            color: '#1f2937',
                            fontWeight: 'bold',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                        },
                        iconTheme: { primary: '#3b82f6', secondary: '#FFFAEE' },
                    });

                    // Play Sound if enabled
                    if (soundEnabled && audioRef.current) {
                        try {
                            audioRef.current.currentTime = 0;
                            const playPromise = audioRef.current.play();
                            if (playPromise !== undefined) {
                                playPromise.catch(error => {
                                    if (IS_DEV) console.warn("Audio play blocked/failed:", error);
                                });
                            }
                        } catch (e) {
                            console.error("Audio error:", e);
                        }
                    } else {
                        if (IS_DEV) console.log('Sound skipped (enabled:', soundEnabled, ')');
                    }
                }

                // Always reload data on any event (INSERT/UPDATE/DELETE)
                if (IS_DEV) console.log('AdminDashboard: Realtime event:', payload.eventType);
                loadOrders();
            });
        }

        return () => {
            if (subscription) subscription.unsubscribe();
        };
    }, [sessionReady, loadOrders, soundEnabled, currentPage, pageSize]);

    // Handle status change
    const handleStatusChange = async (orderId, newStatus) => {
        if (IS_DEV) console.log('handleStatusChange called:', orderId, newStatus);
        const result = await updateOrderStatus(orderId, newStatus);
        if (IS_DEV) console.log('updateOrderStatus result:', result);
        if (result.success) {
            loadOrders();
        }
        return result; // Return result for callback to check
    };

    // Handle blacklist
    const handleBlacklist = async (phone, blacklist) => {
        if (IS_DEV) console.log('handleBlacklist called:', phone, blacklist);
        const result = await setCustomerBlacklist(phone, blacklist);
        if (result.success) {
            loadOrders();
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

    // Stats
    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        today: orders.filter(o => {
            const orderDate = new Date(o.created_at).toDateString();
            return orderDate === new Date().toDateString();
        }).length,
        revenue: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.total || 0), 0)
    };

    const filteredOrders = orders.filter(o => {
        // 1. Filter by Status
        if (filter !== 'all' && o.status !== filter) return false;

        // 2. Filter by Search (Order #, Name, Phone)
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            const orderNum = (o.order_number || '').toLowerCase();
            const name = (o.customer_name || '').toLowerCase();
            const phone = (o.customer_phone || '').toLowerCase();
            return orderNum.includes(term) || name.includes(term) || phone.includes(term);
        }

        return true;
    });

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
                    {/* Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
                        <StatsCard title="Total Commandes" value={stats.total} color="#3b82f6" icon={<IconOrder />} />
                        <StatsCard title="En Attente" value={stats.pending} color="#f59e0b" icon={<IconClock />} />
                        <StatsCard title="Aujourd'hui" value={stats.today} color="#10b981" icon={<IconCheck />} />
                        <StatsCard title="Revenus" value={`${stats.revenue} DH`} color="#8b5cf6" icon={<IconOrder />} />
                    </div>

                    {/* Filter, Refresh & Search */}
                    <div style={{ marginBottom: 20 }}>
                        {/* Search Bar */}
                        <div style={{ marginBottom: 16 }}>
                            <input
                                type="text"
                                placeholder="Rechercher par N° commande, nom ou téléphone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%', padding: '12px 16px', borderRadius: 12,
                                    background: 'var(--card)', border: '1px solid var(--border)',
                                    color: 'var(--text)', fontSize: 15
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
                                {['all', 'pending', 'confirmed', 'preparing', 'delivering', 'delivered', 'cancelled'].map(status => (
                                    <button key={status} onClick={() => setFilter(status)} style={{
                                        padding: '8px 16px', background: filter === status ? (STATUS_CONFIG[status]?.color || 'var(--accent)') : 'var(--card)',
                                        color: filter === status ? '#fff' : 'var(--muted)', border: '1px solid var(--border)',
                                        borderRadius: 20, cursor: 'pointer', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap'
                                    }}>
                                        {status === 'all' ? 'Tous' : STATUS_CONFIG[status]?.label}
                                    </button>
                                ))}
                            </div>

                        </div>
                    </div>

                    {/* Orders List */}
                    {filteredOrders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
                            {isLoading ? (
                                'Chargement...'
                            ) : (
                                <>
                                    <p style={{ marginBottom: 16 }}>Aucune commande trouvée.</p>
                                    <p style={{ fontSize: 13, marginBottom: 16 }}>Si les données ne s&apos;affichent pas après un rafraîchissement, le serveur peut être en démarrage. Cliquez <strong>Actualiser</strong> pour réessayer.</p>
                                    <button onClick={loadOrders} className="btn primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                        <IconRefresh /> Actualiser
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {filteredOrders.map(order => (
                                <OrderCard
                                    key={order.id}
                                    order={order}
                                    onStatusChange={handleStatusChange}
                                    onBlacklist={handleBlacklist}
                                    onShowConfirm={showConfirm}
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
        </div>
    );
}
