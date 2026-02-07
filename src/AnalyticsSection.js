import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

// Simple Icons
const IconBriefcase = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
const IconTrendingUp = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>;
const IconUsers = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const IconDownload = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;

export default function AnalyticsSection() {
    const [timeRange, setTimeRange] = useState('week'); // day, week, month, year
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState({ revenue: 0, orders: 0, avgTicket: 0 });
    const [chartData, setChartData] = useState([]);
    const [topSeller, setTopSeller] = useState(null);



    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            // Calculate date filter
            const now = new Date();
            let startDate = new Date();

            if (timeRange === 'day') {
                startDate.setHours(0, 0, 0, 0); // Start of today
            } else if (timeRange === 'week') {
                startDate.setDate(now.getDate() - 7);
                startDate.setHours(0, 0, 0, 0);
            } else if (timeRange === 'month') {
                startDate.setMonth(now.getMonth() - 1);
                startDate.setHours(0, 0, 0, 0);
            } else if (timeRange === 'year') {
                startDate.setFullYear(now.getFullYear() - 1);
                startDate.setHours(0, 0, 0, 0);
            }

            const isoDate = startDate.toISOString();

            // 1. Fetch orders within the time range (completed/delivered only)
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('items, total, created_at')
                .gte('created_at', isoDate)
                .in('status', ['delivered', 'completed', 'confirmed', 'preparing', 'ready']);

            if (ordersError) throw ordersError;

            // Calculate metrics from orders
            const totalRevenue = orders.reduce((acc, curr) => acc + (parseFloat(curr.total) || 0), 0);
            const totalOrders = orders.length;
            const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            setMetrics({
                revenue: totalRevenue,
                orders: totalOrders,
                avgTicket: avgTicket
            });

            // Group orders by date for chart data
            const revenueByDate = {};
            orders.forEach(order => {
                const dateKey = new Date(order.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + (parseFloat(order.total) || 0);
            });
            setChartData(Object.entries(revenueByDate).map(([date, revenue]) => ({ date, revenue })));

            // 2. Calculate Top Seller from orders items jsonb
            const productSales = {};
            orders.forEach(order => {
                if (order.items && Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        const title = item.title || item.name || 'Unknown';
                        const qty = parseInt(item.qty) || parseInt(item.quantity) || 1;
                        productSales[title] = (productSales[title] || 0) + qty;
                    });
                }
            });

            // Find the top seller
            let topProduct = null;
            let maxQty = 0;
            Object.entries(productSales).forEach(([name, quantity]) => {
                if (quantity > maxQty) {
                    maxQty = quantity;
                    topProduct = { name, quantity_sold: quantity };
                }
            });

            setTopSeller(topProduct);

        } catch (error) {
            console.error('Analytics Error:', error);
            toast.error('Erreur chargement statistiques');
        } finally {
            setLoading(false);
        }
    }, [timeRange]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const downloadReport = () => {
        if (chartData.length === 0) return;

        const ws = XLSX.utils.json_to_sheet(chartData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Rapport");
        XLSX.writeFile(wb, `Rapport_Ventes_${timeRange}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    const periodLabels = { day: "Aujourd'hui", week: "7 Jours", month: "30 Jours", year: "Année" };

    return (
        <div style={{ marginBottom: 32, animation: 'fadeIn 0.5s ease' }}>
            {/* Header & Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: 'var(--text)' }}>Statistiques</h3>
                </div>

                <div style={{ display: 'flex', gap: 8, background: 'var(--card)', padding: 4, borderRadius: 8, border: '1px solid var(--border)' }}>
                    {Object.keys(periodLabels).map(key => (
                        <button
                            key={key}
                            onClick={() => setTimeRange(key)}
                            style={{
                                border: 'none',
                                background: timeRange === key ? 'var(--accent)' : 'transparent',
                                color: timeRange === key ? '#fff' : 'var(--muted)',
                                padding: '6px 12px',
                                borderRadius: 6,
                                fontSize: 13,
                                cursor: 'pointer',
                                fontWeight: 500,
                                transition: 'all 0.2s'
                            }}
                        >
                            {periodLabels[key]}
                        </button>
                    ))}
                    <button
                        onClick={downloadReport}
                        title="Télécharger Excel"
                        style={{ borderLeft: '1px solid var(--border)', background: 'transparent', border: 'none', color: 'var(--text)', padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <IconDownload />
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                <KpiCard icon={<IconTrendingUp />} label="Chiffre d'Affaires" value={`${metrics.revenue.toLocaleString('fr-MA')} MAD`} color="#10b981" loading={loading} />
                <KpiCard icon={<IconUsers />} label="Commandes" value={metrics.orders} color="#3b82f6" loading={loading} />
                <KpiCard icon={<IconBriefcase />} label="Panier Moyen" value={`${Math.round(metrics.avgTicket)} MAD`} color="#8b5cf6" loading={loading} />
                <KpiCard icon={<IconBriefcase />} label="Top Produit" value={topSeller?.name || '-'} sub={`(${topSeller?.quantity_sold || 0} vendus)`} color="#f59e0b" loading={loading} />
            </div>

            {/* Chart Area */}
            <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)', height: 300 }}>
                {loading ? (
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Chargement...</div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={(val) => `${val / 1000}k`} />
                            <Tooltip
                                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }}
                                itemStyle={{ color: 'var(--text)' }}
                            />
                            <Area type="monotone" dataKey="revenue" stroke="var(--accent)" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}

function KpiCard({ icon, label, value, sub, color, loading }) {
    return (
        <div style={{ background: 'var(--card)', padding: 20, borderRadius: 12, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>{label}</span>
                <div style={{ color: color, padding: 8, background: `${color}15`, borderRadius: 8 }}>{icon}</div>
            </div>
            {loading ? (
                <div style={{ height: 28, background: 'var(--border)', borderRadius: 4, width: '60%', animation: 'pulse 1.5s infinite' }}></div>
            ) : (
                <>
                    <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>{value}</span>
                    {sub && <span style={{ fontSize: 12, color: 'var(--muted)' }}>{sub}</span>}
                </>
            )}
        </div>
    );
}
