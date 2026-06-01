import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Gavel, Shield, Package, Sparkles } from 'lucide-react';

function ProductCard({ p, user, onBuy, onBid, bidAmount, setBidAmount, index }) {
  return (
    <motion.div key={p.id} className="card card-hover" style={s.card}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <div style={s.imgArea}>
        {p.imageUrl
          ? <img src={`http://localhost:5018${p.imageUrl}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={s.emoji}>{p.isOrganicCertified ? '🌿' : '🥬'}</span>}
        {p.isOrganicCertified && <span className="badge badge-green" style={s.organicBadge}>✅ Certified</span>}
      </div>
      <div style={s.body}>
        <h3 style={s.name}>{p.name}</h3>
        <p style={s.desc}>{p.description}</p>
        <div style={s.meta}>
          <span style={s.farmer}>👨‍🌾 {p.farmerName}</span>
          <span className="badge badge-gray"><Package size={11} /> {p.quantity} left</span>
        </div>
        {p.certificateHash && (
          <Link to={`/verify/${p.id}`} style={{ textDecoration: 'none' }}>
            <div className="blockchain-badge" style={{ marginBottom: 12, cursor: 'pointer' }}>
              <Shield size={11} /> {p.certificateHash.substring(0, 16)}... <span style={{ fontSize: '10px', opacity: 0.7 }}>View QR ↗</span>
            </div>
          </Link>
        )}
        <div style={s.priceRow}>
          <span style={s.price}>₹{p.price}</span>
          <span style={s.perUnit}>/ unit</span>
        </div>
        {user?.role?.toLowerCase() === 'buyer' && (
          <div style={s.actions}>
            <button className="btn btn-primary" style={s.buyBtn} onClick={() => onBuy(p.id)}>
              <ShoppingCart size={14} /> Buy Now
            </button>
            <div style={s.bidRow}>
              <input className="input" style={s.bidInput} type="number" placeholder="Bid ₹"
                value={bidAmount[p.id] || ''} onChange={e => setBidAmount(prev => ({ ...prev, [p.id]: e.target.value }))} />
              <button style={s.bidBtn} onClick={() => onBid(p.id)} title="Place Bid"><Gavel size={14} /></button>
            </div>
          </div>
        )}
        {!user && (
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            onClick={() => window.location.href = '/login'}>Login to Buy</button>
        )}
      </div>
    </motion.div>
  );
}

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [bidAmount, setBidAmount] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/product').then(res => { setProducts(res.data); setLoading(false); });
    if (user?.role?.toLowerCase() === 'buyer' && user?.userId) {
      api.get(`/product/recommendations/${user.userId}`)
        .then(res => setRecommendations(res.data))
        .catch(() => {});
    }
  }, [user]);

  const placeBid = async (productId) => {
    if (!user) return navigate('/login');
    const amount = parseFloat(bidAmount[productId]);
    if (!amount || amount <= 0) return toast.error('Enter a valid bid amount');
    try {
      await api.post('/bid', { productId, buyerId: 0, amount });
      toast.success('Bid placed!');
      setBidAmount(prev => ({ ...prev, [productId]: '' }));
    } catch { toast.error('Failed to place bid'); }
  };

  const placeOrder = async (productId) => {
    if (!user) return navigate('/login');
    try {
      await api.post('/order', { buyerId: 0, items: [{ productId, quantity: 1 }] });
      toast.success('Order placed!');
    } catch { toast.error('Failed to place order'); }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.farmerName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'organic' && p.isOrganicCertified);
    return matchSearch && matchFilter;
  });

  const cardProps = { user, onBuy: placeOrder, onBid: placeBid, bidAmount, setBidAmount };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Marketplace</h1>
          <p className="page-sub">{products.length} fresh organic products available</p>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Sparkles size={16} color="var(--accent)" />
            <span className="section-title">Recommended for You</span>
            <span className="count-badge">{recommendations.length}</span>
          </div>
          <div className="grid-auto">
            {recommendations.map((p, i) => <ProductCard key={p.id} p={p} index={i} {...cardProps} />)}
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div style={s.toolbar}>
        <div style={s.searchBox}>
          <Search size={15} style={s.searchIcon} />
          <input className="input" style={{ paddingLeft: 38 }} placeholder="Search products or farmers..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={s.filters}>
          {['all', 'organic'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className="btn"
              style={{ ...s.filterBtn, ...(filter === f ? s.filterBtnActive : {}) }}>
              {f === 'all' ? 'All Products' : '🌿 Organic Only'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={s.empty}>Loading products...</div>
      ) : filtered.length === 0 ? (
        <div style={s.empty}>No products found 🌱</div>
      ) : (
        <div className="grid-auto">
          {filtered.map((p, i) => <ProductCard key={p.id} p={p} index={i} {...cardProps} />)}
        </div>
      )}
    </div>
  );
}

const s = {
  toolbar: { display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' },
  searchBox: { position: 'relative', flex: 1, minWidth: 240 },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#484f58' },
  filters: { display: 'flex', gap: 8 },
  filterBtn: { background: '#21262d', border: '1.5px solid #30363d', color: '#8b949e', fontFamily: 'Inter, sans-serif' },
  filterBtnActive: { background: 'rgba(63,185,80,0.15)', border: '1.5px solid #2ea043', color: '#3fb950' },
  card: { overflow: 'hidden', borderRadius: 16 },
  imgArea: { background: 'linear-gradient(135deg, #161b22, #21262d)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', minHeight: 110, borderBottom: '1px solid #30363d', overflow: 'hidden' },
  emoji: { fontSize: 48 },
  organicBadge: { position: 'absolute', top: 10, right: 10 },
  body: { padding: 18 },
  name: { fontSize: 16, fontWeight: 700, color: '#e6edf3', marginBottom: 6 },
  desc: { fontSize: 13, color: '#8b949e', marginBottom: 12, lineHeight: 1.5 },
  meta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  farmer: { fontSize: 12, color: '#484f58' },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 14 },
  price: { fontSize: 22, fontWeight: 800, color: '#3fb950' },
  perUnit: { fontSize: 12, color: '#484f58' },
  actions: { borderTop: '1px solid #30363d', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 },
  buyBtn: { width: '100%', justifyContent: 'center' },
  bidRow: { display: 'flex', gap: 8 },
  bidInput: { flex: 1 },
  bidBtn: { padding: '9px 14px', background: 'rgba(240,136,62,0.15)', border: '1.5px solid rgba(240,136,62,0.4)', color: '#f0883e', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.15s' },
  empty: { textAlign: 'center', color: '#484f58', padding: 60, fontSize: 16 },
};
