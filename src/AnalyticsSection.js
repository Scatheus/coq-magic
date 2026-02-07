import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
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
    const [metrics, setMetrics] = useState({ 
        revenue: 0, 
        orders: 0, 
        avgTicket: 0,
        customers: 0,
        growthRate: 0,
        deliveryRate: 0,
        cancelRate: 0
    });
    const [chartData, setChartData] = useState([]);
    const [topSeller, setTopSeller] = useState(null);
    const [categoryData, setCategoryData] = useState([]);
    const [hourlyData, setHourlyData] = useState([]);
    const [customerData, setCustomerData] = useState([]);
    const [activeTab, setActiveTab] = useState('overview'); // overview, products, customers, trends



    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            // Calculate date filter
            const now = new Date();
            let startDate = new Date();
            let previousStartDate = new Date();

            if (timeRange === 'day') {
                startDate.setHours(0, 0, 0, 0);
                previousStartDate.setDate(startDate.getDate() - 1);
                previousStartDate.setHours(0, 0, 0, 0);
            } else if (timeRange === 'week') {
                startDate.setDate(now.getDate() - 7);
                startDate.setHours(0, 0, 0, 0);
                previousStartDate.setDate(startDate.getDate() - 7);
                previousStartDate.setHours(0, 0, 0, 0);
            } else if (timeRange === 'month') {
                startDate.setMonth(now.getMonth() - 1);
                startDate.setHours(0, 0, 0, 0);
                previousStartDate.setMonth(startDate.getMonth() - 1);
                previousStartDate.setHours(0, 0, 0, 0);
            } else if (timeRange === 'year') {
                startDate.setFullYear(now.getFullYear() - 1);
                startDate.setHours(0, 0, 0, 0);
                previousStartDate.setFullYear(startDate.getFullYear() - 1);
                previousStartDate.setHours(0, 0, 0, 0);
            }

            const isoDate = startDate.toISOString();
            const previousIsoDate = previousStartDate.toISOString();

            // 1. Fetch current period orders
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('items, total, created_at, customer_phone, status, delivery_address')
                .gte('created_at', isoDate)
                .in('status', ['delivered', 'completed', 'confirmed', 'preparing', 'ready']);

            // 2. Fetch previous period orders for growth calculation
            const { data: previousOrders } = await supabase
                .from('orders')
                .select('total, created_at')
                .gte('created_at', previousIsoDate)
                .lt('created_at', isoDate)
                .in('status', ['delivered', 'completed']);

            if (ordersError || !orders) {
                throw new Error('Failed to fetch orders');
            }

            // Calculate basic metrics
            const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
            const totalOrders = orders.length;
            const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;
            const uniqueCustomers = new Set(orders.map(order => order.customer_phone)).size;
            
            // Calculate growth rate
            const previousRevenue = previousOrders?.reduce((sum, order) => sum + (order.total || 0), 0) || 0;
            const growthRate = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;

            // Calculate delivery and cancel rates
            const deliveredOrders = orders.filter(order => order.status === 'delivered').length;
            const cancelledOrders = orders.filter(order => order.status === 'cancelled').length;
            const deliveryRate = totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0;
            const cancelRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;

            setMetrics({
                revenue: totalRevenue,
                orders: totalOrders,
                avgTicket,
                customers: uniqueCustomers,
                growthRate,
                deliveryRate,
                cancelRate
            });

            // Prepare chart data (daily aggregation)
            const dailyData = {};
            orders.forEach(order => {
                const date = new Date(order.created_at).toLocaleDateString('fr-FR');
                if (!dailyData[date]) {
                    dailyData[date] = { date, revenue: 0, orders: 0 };
                }
                dailyData[date].revenue += order.total || 0;
                dailyData[date].orders += 1;
            });
            setChartData(Object.values(dailyData));

            // Find top selling product
            const productSales = {};
            orders.forEach(order => {
                if (order.items && Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        if (item.title) {
                            productSales[item.title] = (productSales[item.title] || 0) + (item.qty || 0);
                        }
                    });
                }
            });
            
            const topProduct = Object.entries(productSales)
                .sort(([,a], [,b]) => b - a)[0];
            setTopSeller(topProduct ? { name: topProduct[0], quantity: topProduct[1] } : null);

            // Category analysis
            const categorySales = {};
            orders.forEach(order => {
                if (order.items && Array.isArray(order.items)) {
                    order.items.forEach(item => {
                        const category = item.cat || 'Autre';
                        categorySales[category] = (categorySales[category] || 0) + (item.total || item.price * item.qty || 0);
                    });
                }
            });
            
            const categoryArray = Object.entries(categorySales).map(([name, value]) => ({
                name,
                value
            }));
            setCategoryData(categoryArray);

            // Hourly analysis (for peak hours)
            const hourlySales = {};
            orders.forEach(order => {
                const hour = new Date(order.created_at).getHours();
                hourlySales[hour] = (hourlySales[hour] || 0) + 1;
            });
            
            const hourlyArray = Array.from({ length: 24 }, (_, i) => ({
                hour: `${i}h`,
                orders: hourlySales[i] || 0
            }));
            setHourlyData(hourlyArray);

            // Customer analysis (repeat customers)
            const customerOrders = {};
            orders.forEach(order => {
                const phone = order.customer_phone;
                if (!customerOrders[phone]) {
                    customerOrders[phone] = { count: 0, total: 0 };
                }
                customerOrders[phone].count += 1;
                customerOrders[phone].total += order.total || 0;
            });

            const repeatCustomers = Object.values(customerOrders).filter(customer => customer.count > 1);
            const customerArray = [
                { name: 'Nouveaux clients', value: uniqueCustomers - repeatCustomers.length },
                { name: 'Clients fidèles', value: repeatCustomers.length }
            ];
            setCustomerData(customerArray);

        } catch (error) {
            console.error('Analytics fetch error:', error);
            toast.error('Erreur lors du chargement des statistiques');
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

    const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#f97316'];

    return (
        <div style={{ marginBottom: 32, animation: 'fadeIn 0.5s ease' }}>
            {/* Header & Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: 'var(--text)' }}>Statistiques Avancées</h3>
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

            {/* Tabs Navigation */}
            <div style={{ display: 'flex', background: 'var(--card)', borderRadius: 8, padding: 4, marginBottom: 20, border: '1px solid var(--border)' }}>
                {['overview', 'products', 'customers', 'trends'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            border: 'none',
                            background: activeTab === tab ? 'var(--accent)' : 'transparent',
                            color: activeTab === tab ? '#fff' : 'var(--muted)',
                            padding: '8px 16px',
                            borderRadius: 6,
                            fontSize: 13,
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: 'all 0.2s',
                            textTransform: 'capitalize'
                        }}
                    >
                        {tab === 'overview' ? 'Vue d\'ensemble' : 
                         tab === 'products' ? 'Produits' :
                         tab === 'customers' ? 'Clients' : 'Tendances'}
                    </button>
                ))}
            </div>

            {/* Enhanced KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                <KpiCard icon={<IconTrendingUp />} label="Chiffre d'Affaires" value={`${metrics.revenue.toLocaleString('fr-MA')} MAD`} color="#10b981" loading={loading} />
                <KpiCard icon={<IconUsers />} label="Commandes" value={metrics.orders} color="#3b82f6" loading={loading} />
                <KpiCard icon={<IconBriefcase />} label="Panier Moyen" value={`${Math.round(metrics.avgTicket)} MAD`} color="#8b5cf6" loading={loading} />
                <KpiCard icon={<IconUsers />} label="Clients" value={metrics.customers} color="#f59e0b" loading={loading} />
                <KpiCard icon={<IconTrendingUp />} label="Croissance" value={`${metrics.growthRate.toFixed(1)}%`} color={metrics.growthRate >= 0 ? "#10b981" : "#ef4444"} loading={loading} />
                <KpiCard icon={<IconBriefcase />} label="Taux Livraison" value={`${metrics.deliveryRate.toFixed(1)}%`} color="#10b981" loading={loading} />
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <>
                    {/* Revenue Chart */}
                    <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)', height: 300, marginBottom: 20 }}>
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

                    {/* Top Product */}
                    {topSeller && (
                        <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)', marginBottom: 20 }}>
                            <h4 style={{ margin: '0 0 10px 0', color: 'var(--text)' }}>Produit le Plus Vendu</h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>{topSeller.name}</span>
                                <span style={{ background: 'var(--accent)', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 12 }}>
                                    {topSeller.quantity} unités
                                </span>
                            </div>
                        </div>
                    )}
                </>
            )}

            {activeTab === 'products' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* Category Distribution */}
                    <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: 'var(--text)' }}>Répartition par Catégorie</h4>
                        {loading ? (
                            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Chargement...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Top Product */}
                    {topSeller && (
                        <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
                            <h4 style={{ margin: '0 0 15px 0', color: 'var(--text)' }}>Produit Phare</h4>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>
                                    {topSeller.name}
                                </div>
                                <div style={{ fontSize: 16, color: 'var(--muted)' }}>
                                    {topSeller.quantity} unités vendues
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'customers' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* Customer Type Distribution */}
                    <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: 'var(--text)' }}>Type de Clients</h4>
                        {loading ? (
                            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Chargement...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={customerData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {customerData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Customer Metrics */}
                    <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: 'var(--text)' }}>Métriques Clients</h4>
                        <div style={{ display: 'grid', gap: 15 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ color: 'var(--muted)' }}>Clients Uniques</span>
                                <span style={{ fontWeight: 600, color: 'var(--text)' }}>{metrics.customers}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ color: 'var(--muted)' }}>Taux de Rétention</span>
                                <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                                    {customerData.length > 1 ? ((customerData[1]?.value / metrics.customers) * 100).toFixed(1) : 0}%
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                                <span style={{ color: 'var(--muted)' }}>Taux d'Annulation</span>
                                <span style={{ fontWeight: 600, color: metrics.cancelRate > 10 ? '#ef4444' : 'var(--text)' }}>
                                    {metrics.cancelRate.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'trends' && (
                <div style={{ background: 'var(--card)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
                    <h4 style={{ margin: '0 0 15px 0', color: 'var(--text)' }}>Heures de Pointe</h4>
                    {loading ? (
                        <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Chargement...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={hourlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }}
                                    itemStyle={{ color: 'var(--text)' }}
                                />
                                <Bar dataKey="orders" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            )}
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
