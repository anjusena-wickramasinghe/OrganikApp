import { useEffect, useState, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Users, Package, ShoppingCart, TrendingUp, Leaf, Shield, Search, Trash2 } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const TABS = ['Overview', 'Users', 'Products', 'Orders'];

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="card stat-card">
    <div className="stat-icon" style={{ background: color + '22' }}>
      <Icon size={20} color={color} />
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-change stat-up">{sub}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '10px 14px', fontSize: 13 }}>
      <div style={{ color: 'var(--text2)', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.name === 'Revenue' ? `₹${p.value}` : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => { setSearch(''); setStatusFilter('All'); }, [tab]);

  const fetchAll = async () => {
    try {
      const [s, u, p, o] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/products'),
        api.get('/admin/orders'),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setProducts(p.data);
      setOrders(o.data);
    } catch {
      toast.error('Failed to load admin data.');
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted.');
    } catch { toast.error('Failed to delete user.'); }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success('Product deleted.');
    } catch { toast.error('Failed to delete product.'); }
  };

  const filteredUsers = useMemo(() =>
    users.filter(u =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    ), [users, search]);

  const filteredProducts = useMemo(() =>
    products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [products, search]);

  const filteredOrders = useMemo(() =>
    orders.filter(o =>
      (statusFilter === 'All' || o.status === statusFilter) &&
      String(o.id).includes(search)
    ), [orders, search, statusFilter]);

  const orderStatuses = ['All', ...new Set(orders.map(o => o.status))];

  return (
    <div className="page" style={{ paddingTop: 24 }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Admin Dashboard</div>
          <div className="page-sub">Platform overview and management</div>
        </div>
        <div className="badge badge-green"><Shield size={12} /> Admin</div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
          >{t}</button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {tab === 'Overview' && stats && (
        <>
          {/* Stat Cards */}
          <div className="grid-4" style={{ marginBottom: 28 }}>
            <StatCard icon={Users} label="Total Users" value={stats.totalUsers}
              sub={`${stats.farmers} Farmers · ${stats.buyers} Buyers`} color="var(--green-light)" />
            <StatCard icon={Package} label="Products" value={stats.totalProducts}
              sub={`${stats.certifiedProducts} Certified`} color="var(--accent)" />
            <StatCard icon={ShoppingCart} label="Orders" value={stats.totalOrders} color="#60a5fa" />
            <StatCard icon={TrendingUp} label="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} color="#a78bfa" />
          </div>

          {/* Charts */}
          <div className="grid-2" style={{ gap: 20 }}>
            <div className="card" style={{ padding: 20 }}>
              <div className="section-header">
                <span className="section-title">Monthly Orders</span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.monthly} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" name="Orders" fill="var(--green)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div className="section-header">
                <span className="section-title">Monthly Revenue (₹)</span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={stats.monthly} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
                  <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#a78bfa" strokeWidth={2} dot={{ r: 4, fill: '#a78bfa' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Role breakdown */}
          <div className="grid-2" style={{ marginTop: 20 }}>
            <div className="card" style={{ padding: 20 }}>
              <div className="section-title" style={{ marginBottom: 16 }}>User Breakdown</div>
              {[
                { label: 'Farmers', count: stats.farmers, color: 'var(--green-light)', pct: stats.totalUsers ? Math.round(stats.farmers / stats.totalUsers * 100) : 0 },
                { label: 'Buyers', count: stats.buyers, color: '#60a5fa', pct: stats.totalUsers ? Math.round(stats.buyers / stats.totalUsers * 100) : 0 },
                { label: 'Admins', count: stats.totalUsers - stats.farmers - stats.buyers, color: '#a78bfa', pct: stats.totalUsers ? Math.round((stats.totalUsers - stats.farmers - stats.buyers) / stats.totalUsers * 100) : 0 },
              ].map(({ label, count, color, pct }) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: 'var(--text2)' }}>{label}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>{count} <span style={{ color: 'var(--text3)' }}>({pct}%)</span></span>
                  </div>
                  <div style={{ height: 6, background: 'var(--surface2)', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div className="section-title" style={{ marginBottom: 16 }}>Product Certification</div>
              {[
                { label: 'Organic Certified', count: stats.certifiedProducts, color: 'var(--green-light)' },
                { label: 'Uncertified', count: stats.totalProducts - stats.certifiedProducts, color: 'var(--text3)' },
              ].map(({ label, count, color }) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: 'var(--text2)' }}>{label}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--surface2)', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: stats.totalProducts ? `${Math.round(count / stats.totalProducts * 100)}%` : '0%', background: color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── USERS ── */}
      {tab === 'Users' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="section-title">Users <span className="count-badge">{filteredUsers.length}</span></div>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
              <input className="input" style={{ paddingLeft: 32, width: 240 }} placeholder="Search name or email…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>
                  {['ID', 'Name', 'Email', 'Role', 'Joined', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--text3)' }}>{u.id}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 500 }}>{u.name}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`badge ${u.role === 'Admin' ? 'badge-orange' : u.role === 'Farmer' ? 'badge-green' : 'badge-gray'}`}>{u.role}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}><Trash2 size={12} /></button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={6} className="empty-state"><div className="empty-icon">👥</div>No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── PRODUCTS ── */}
      {tab === 'Products' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="section-title">Products <span className="count-badge">{filteredProducts.length}</span></div>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
              <input className="input" style={{ paddingLeft: 32, width: 240 }} placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>
                  {['ID', 'Product', 'Farmer', 'Price', 'Qty', 'Certified', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--text3)' }}>{p.id}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {p.imageUrl
                          ? <img src={`http://localhost:5018${p.imageUrl}`} style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }} />
                          : <div style={{ width: 32, height: 32, borderRadius: 6, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Leaf size={14} color="var(--green-light)" /></div>
                        }
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{p.farmerName}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>₹{p.price}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{p.quantity}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {p.isOrganicCertified
                        ? <span className="badge badge-green"><Leaf size={10} /> Certified</span>
                        : <span className="badge badge-gray">No</span>}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}><Trash2 size={12} /></button>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr><td colSpan={7} className="empty-state"><div className="empty-icon">🌿</div>No products found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── ORDERS ── */}
      {tab === 'Orders' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="section-title">Orders <span className="count-badge">{filteredOrders.length}</span></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <select className="input" style={{ width: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                {orderStatuses.map(s => <option key={s}>{s}</option>)}
              </select>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
                <input className="input" style={{ paddingLeft: 32, width: 180 }} placeholder="Search by ID…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>
                  {['Order ID', 'Total', 'Status', 'Items', 'Date'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--text3)', fontFamily: 'monospace' }}>#{o.id}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>₹{o.totalAmount.toLocaleString()}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`badge ${o.status === 'Delivered' ? 'badge-green' : o.status === 'Pending' ? 'badge-orange' : 'badge-gray'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{o.items?.length} item(s)</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text2)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr><td colSpan={5} className="empty-state"><div className="empty-icon">📦</div>No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
