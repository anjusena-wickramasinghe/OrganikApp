import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Gavel, ChevronDown, CheckCircle, XCircle } from 'lucide-react';

const statusConfig = {
  Pending: { color: '#f0883e', bg: 'rgba(240,136,62,0.1)', border: 'rgba(240,136,62,0.3)' },
  Accepted: { color: '#3fb950', bg: 'rgba(63,185,80,0.1)', border: 'rgba(63,185,80,0.3)' },
  Rejected: { color: '#f85149', bg: 'rgba(248,81,73,0.1)', border: 'rgba(248,81,73,0.3)' },
};

export default function Bids() {
  const [products, setProducts] = useState([]);
  const [bids, setBids] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    api.get('/product').then(res => setProducts(res.data));
  }, []);

  const loadBids = async (productId) => {
    setSelectedProduct(productId);
    if (productId) {
      const res = await api.get(`/bid/product/${productId}`);
      setBids(res.data);
    } else setBids([]);
  };

  const handleAction = async (bidId, action) => {
    try {
      await api.patch(`/bid/${bidId}/action`, { action });
      toast.success(`Bid ${action}ed!`);
      loadBids(selectedProduct);
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bidding System</h1>
          <p className="page-sub">View and manage bids on products</p>
        </div>
      </div>

      <div className="card" style={s.selectCard}>
        <Gavel size={16} color="#3fb950" />
        <div style={s.selectWrap}>
          <select className="input" style={{ paddingRight: '36px', appearance: 'none' }}
            value={selectedProduct} onChange={e => loadBids(e.target.value)}>
            <option value="">Select a product to view bids</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name} — ${p.price}</option>)}
          </select>
          <ChevronDown size={14} style={s.chevron} />
        </div>
      </div>

      {selectedProduct && bids.length === 0 && (
        <div className="empty-state card">
          <div className="empty-icon">🔨</div>
          <p>No bids for this product yet.</p>
        </div>
      )}

      <div style={s.list}>
        {bids.map((b, i) => {
          const status = statusConfig[b.status] || statusConfig.Pending;
          return (
            <motion.div key={b.id} className="card" style={s.card}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <div style={s.cardHeader}>
                <div style={s.buyerInfo}>
                  <div style={s.avatar}>{b.buyerName[0].toUpperCase()}</div>
                  <div>
                    <div style={s.buyerName}>{b.buyerName}</div>
                    <div style={s.date}>{new Date(b.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div style={{ ...s.statusBadge, background: status.bg, color: status.color, border: `1.5px solid ${status.border}` }}>
                  {b.status}
                </div>
              </div>
              <div style={s.amountRow}>
                <span style={s.amountLabel}>Bid Amount</span>
                <span style={s.amount}>${b.amount}</span>
              </div>
              {user?.role?.toLowerCase() === 'farmer' && b.status === 'Pending' && (
                <div style={s.actions}>
                  <button className="btn btn-primary" style={s.actionBtn} onClick={() => handleAction(b.id, 'Accept')}>
                    <CheckCircle size={14} /> Accept
                  </button>
                  <button className="btn btn-danger" style={s.actionBtn} onClick={() => handleAction(b.id, 'Reject')}>
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const s = {
  selectCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', marginBottom: '24px' },
  selectWrap: { position: 'relative', flex: 1 },
  chevron: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#484f58', pointerEvents: 'none' },
  list: { display: 'flex', flexDirection: 'column', gap: '14px' },
  card: { padding: '22px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  buyerInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #2ea043, #3fb950)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '700', color: 'white' },
  buyerName: { fontSize: '14px', fontWeight: '700', color: '#e6edf3' },
  date: { fontSize: '12px', color: '#484f58', marginTop: '2px' },
  statusBadge: { padding: '5px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' },
  amountRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#21262d', padding: '12px 16px', borderRadius: '10px', marginBottom: '14px', border: '1px solid #30363d' },
  amountLabel: { fontSize: '13px', color: '#8b949e' },
  amount: { fontSize: '22px', fontWeight: '800', color: '#f0883e' },
  actions: { display: 'flex', gap: '10px' },
  actionBtn: { flex: 1, justifyContent: 'center' },
};
