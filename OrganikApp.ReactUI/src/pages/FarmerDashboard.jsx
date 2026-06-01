import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Plus, Package, DollarSign, Shield, TrendingUp, X, Leaf, Check, ShoppingBag, Truck, CheckCircle, Clock } from 'lucide-react';

const statusColors = {
  Pending:   { color: '#f0883e', bg: 'rgba(240,136,62,0.1)',  border: 'rgba(240,136,62,0.3)'  },
  Shipped:   { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.3)'  },
  Delivered: { color: '#3fb950', bg: 'rgba(63,185,80,0.1)',   border: 'rgba(63,185,80,0.3)'   },
};

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '', quantity: '', isOrganicCertified: false });
  const [showForm, setShowForm] = useState(false);
  const userId = user?.userId;

  useEffect(() => {
    api.get('/product').then(res => setProducts(res.data.filter(p => p.farmerName === user?.name)));
    api.get('/order/all-orders').then(res => setOrders(res.data)).catch(() => {});
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/order/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success(`Order #${orderId} marked as ${status}`);
    } catch { toast.error('Failed to update order status'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/product', {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity),
        isOrganicCertified: form.isOrganicCertified,
        farmerId: 0
      });
      setProducts([...products, res.data]);
      setForm({ name: '', description: '', price: '', quantity: '', isOrganicCertified: false });
      setShowForm(false);
      toast.success('Product added! 🌿');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.Message || err.response?.status;
      toast.error(`Failed: ${msg || 'Unknown error'}`);
    }
  };

  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const organicCount = products.filter(p => p.isOrganicCertified).length;

  const stats = [
    { icon: <Package size={20} color="#3fb950" />, bg: 'rgba(63,185,80,0.1)', value: products.length, label: 'Total Products' },
    { icon: <DollarSign size={20} color="#f0883e" />, bg: 'rgba(240,136,62,0.1)', value: `$${totalValue.toFixed(0)}`, label: 'Inventory Value' },
    { icon: <Shield size={20} color="#60a5fa" />, bg: 'rgba(96,165,250,0.1)', value: organicCount, label: 'Certified Organic' },
    { icon: <TrendingUp size={20} color="#c084fc" />, bg: 'rgba(192,132,252,0.1)', value: '4.9★', label: 'Avg. Rating' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-sub">Here's what's happening with your farm today</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Add Product</button>
      </div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {stats.map((stat, i) => (
          <motion.div key={i} className="card stat-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="stat-icon" style={{ background: stat.bg }}>{stat.icon}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button onClick={() => setTab('products')} className={tab === 'products' ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}>
          <Package size={14} /> Products ({products.length})
        </button>
        <button onClick={() => setTab('orders')} className={tab === 'orders' ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}>
          <ShoppingBag size={14} /> Orders ({orders.length})
        </button>
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <>
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="section-title">My Products</span>
              <span className="count-badge">{products.length}</span>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => setShowForm(true)}><Plus size={13} /> New</button>
          </div>

      {products.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">🌱</div>
          <h3 style={{ fontWeight: '700', color: '#e6edf3', marginBottom: '6px' }}>No products yet</h3>
          <p>Add your first product to start selling</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setShowForm(true)}><Plus size={15} /> Add Product</button>
        </div>
      ) : (
        <div className="grid-auto">
          {products.map((p, i) => (
            <motion.div key={p.id} className="card card-hover" style={s.productCard}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div style={s.imgArea}>
                <span style={s.emoji}>{p.isOrganicCertified ? '🌿' : '🥬'}</span>
                {p.isOrganicCertified && <div className="blockchain-badge" style={{ position: 'absolute', bottom: '10px', left: '10px' }}><Shield size={10} /> Verified</div>}
              </div>
              <div style={s.body}>
                <div style={s.productTop}>
                  <h3 style={s.productName}>{p.name}</h3>
                  {p.isOrganicCertified && <span className="badge badge-green">Organic</span>}
                </div>
                <p style={s.productDesc}>{p.description}</p>
                <div style={s.productMeta}>
                  <span style={s.price}>${p.price}</span>
                  <span className="badge badge-gray"><Package size={11} /> {p.quantity} units</span>
                </div>
                {p.certificateHash && (
                  <div className="blockchain-badge"><Shield size={11} /> {p.certificateHash.substring(0, 20)}...</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
        </>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <>
          <div className="section-header">
            <span className="section-title">All Orders</span>
            <span className="count-badge">{orders.length}</span>
          </div>
          {orders.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-icon">📦</div>
              <p>No orders yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {orders.map((o, i) => {
                const sc = statusColors[o.status] || statusColors.Pending;
                return (
                  <motion.div key={o.id} className="card" style={{ padding: '20px' }}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(63,185,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Package size={16} color="#3fb950" />
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', color: '#e6edf3', fontSize: '14px' }}>Order #{o.id}</div>
                          <div style={{ fontSize: '12px', color: '#484f58' }}>{new Date(o.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '600', background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                          {o.status}
                        </span>
                        <span style={{ fontWeight: '800', color: '#3fb950', fontSize: '16px' }}>${o.totalAmount}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      {o.items?.map((item, j) => (
                        <span key={j} className="badge badge-gray">Product #{item.productId} × {item.quantity}</span>
                      ))}
                    </div>
                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #30363d', paddingTop: '14px' }}>
                      {o.status === 'Pending' && (
                        <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                          onClick={() => updateOrderStatus(o.id, 'Shipped')}>
                          <Truck size={14} /> Accept & Ship
                        </button>
                      )}
                      {o.status === 'Shipped' && (
                        <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                          onClick={() => updateOrderStatus(o.id, 'Delivered')}>
                          <CheckCircle size={14} /> Mark Delivered
                        </button>
                      )}
                      {o.status === 'Delivered' && (
                        <div style={{ flex: 1, textAlign: 'center', fontSize: '13px', color: '#3fb950', fontWeight: '600' }}>
                          ✅ Order Completed
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <motion.div className="card" style={s.modal} initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}>
            <div style={s.modalHeader}>
              <div style={s.modalTitle}><Leaf size={17} color="#16a34a" /> Add New Product</div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="field"><label>Product Name</label><input className="input" id="productName" name="productName" placeholder="e.g. Organic Tomatoes" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="field"><label>Price ($)</label><input className="input" id="price" name="price" type="number" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div className="field"><label>Quantity</label><input className="input" id="quantity" name="quantity" type="number" placeholder="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></div>
                <div className="field"><label>Description</label><input className="input" id="description" name="description" placeholder="Short description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required /></div>
              </div>
              <label style={s.certToggle} onClick={() => setForm({ ...form, isOrganicCertified: !form.isOrganicCertified })}>
                <div style={{ ...s.certCheck, ...(form.isOrganicCertified ? s.certCheckActive : {}) }}>
                  {form.isOrganicCertified && <Check size={12} color="#fff" />}
                </div>
                <div>
                  <div style={s.certLabel}>🌿 Organic Certified</div>
                  <div style={s.certSub}>Generates a blockchain hash proof for authenticity</div>
                </div>
              </label>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Plus size={14} /> Add Product</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

const s = {
  productCard: { overflow: 'hidden', borderRadius: '16px' },
  imgArea: { background: 'linear-gradient(135deg, #161b22, #21262d)', padding: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', minHeight: '110px', borderBottom: '1px solid #30363d' },
  emoji: { fontSize: '48px' },
  body: { padding: '16px' },
  productTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  productName: { fontSize: '15px', fontWeight: '700', color: '#e6edf3' },
  productDesc: { fontSize: '12px', color: '#8b949e', marginBottom: '12px', lineHeight: 1.5 },
  productMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  price: { fontSize: '20px', fontWeight: '800', color: '#3fb950' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '20px', backdropFilter: 'blur(6px)' },
  modal: { width: '100%', maxWidth: '560px', padding: '28px', borderRadius: '20px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { fontSize: '16px', fontWeight: '700', color: '#e6edf3', display: 'flex', alignItems: 'center', gap: '8px' },
  closeBtn: { background: '#21262d', border: '1px solid #30363d', cursor: 'pointer', color: '#8b949e', display: 'flex', padding: '6px', borderRadius: '8px' },
  certToggle: { display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', background: 'rgba(63,185,80,0.08)', borderRadius: '12px', border: '1.5px solid rgba(63,185,80,0.25)', cursor: 'pointer' },
  certCheck: { width: '22px', height: '22px', borderRadius: '6px', border: '2px solid #30363d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' },
  certCheckActive: { background: '#2ea043', border: '2px solid #2ea043' },
  certLabel: { fontSize: '14px', fontWeight: '600', color: '#e6edf3' },
  certSub: { fontSize: '12px', color: '#8b949e', marginTop: '2px' },
};
