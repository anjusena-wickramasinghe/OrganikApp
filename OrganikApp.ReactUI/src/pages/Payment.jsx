import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { CreditCard, Lock, CheckCircle, ArrowLeft } from 'lucide-react';

export default function Payment() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ cardNumber: '', cardHolder: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  const formatCard = (val) => val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (val) => { const v = val.replace(/\D/g, '').slice(0, 4); return v.length >= 3 ? `${v.slice(0,2)}/${v.slice(2)}` : v; };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/payment', {
        orderId: parseInt(orderId),
        cardNumber: form.cardNumber.replace(/\s/g, ''),
        cardHolder: form.cardHolder,
        expiry: form.expiry,
        cvv: form.cvv
      });
      setSuccess(res.data);
      toast.success('Payment successful! 💳');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div style={{ minHeight: '100vh', background: '#0d1117', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '20px', padding: '48px', maxWidth: '440px', width: '100%', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(63,185,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <CheckCircle size={36} color="#3fb950" />
        </div>
        <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#e6edf3', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Payment Successful!</h2>
        <p style={{ color: '#8b949e', fontSize: '14px', marginBottom: '24px', fontFamily: 'Inter, sans-serif' }}>Your order has been confirmed and will be shipped soon.</p>
        {[
          { label: 'Transaction ID', value: success.transactionId },
          { label: 'Amount Paid', value: `$${success.amount}` },
          { label: 'Date', value: new Date(success.paidAt).toLocaleString() },
          { label: 'Order', value: `#${orderId}` },
        ].map(row => (
          <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #21262d', fontFamily: 'Inter, sans-serif' }}>
            <span style={{ fontSize: '13px', color: '#8b949e' }}>{row.label}</span>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#e6edf3', fontFamily: 'monospace' }}>{row.value}</span>
          </div>
        ))}
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }}
          onClick={() => navigate('/orders')}>View My Orders</button>
      </motion.div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '20px', padding: '40px', maxWidth: '440px', width: '100%' }}>

        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', marginBottom: '24px', fontFamily: 'Inter, sans-serif' }}>
          <ArrowLeft size={15} /> Back
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <CreditCard size={22} color="#3fb950" />
          <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#e6edf3', fontFamily: 'Inter, sans-serif' }}>Payment</h1>
        </div>
        <p style={{ color: '#8b949e', fontSize: '13px', marginBottom: '28px', fontFamily: 'Inter, sans-serif' }}>Order #{orderId} — Secure simulated payment</p>

        {/* Card Preview */}
        <div style={{ background: 'linear-gradient(135deg, #2ea043, #1a7a30)', borderRadius: '14px', padding: '24px', marginBottom: '28px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', marginBottom: '16px', fontFamily: 'Inter, sans-serif', letterSpacing: '1px' }}>ORGANIK PAY</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#fff', letterSpacing: '3px', marginBottom: '20px', fontFamily: 'monospace' }}>
            {form.cardNumber || '•••• •••• •••• ••••'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontFamily: 'Inter, sans-serif' }}>CARD HOLDER</div>
              <div style={{ fontSize: '13px', color: '#fff', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>{form.cardHolder || 'YOUR NAME'}</div>
            </div>
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontFamily: 'Inter, sans-serif' }}>EXPIRES</div>
              <div style={{ fontSize: '13px', color: '#fff', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>{form.expiry || 'MM/YY'}</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="field">
            <label style={{ color: '#8b949e', fontSize: '13px', fontWeight: '600' }}>Card Number</label>
            <input className="input" placeholder="1234 5678 9012 3456" value={form.cardNumber}
              onChange={e => setForm({ ...form, cardNumber: formatCard(e.target.value) })} required />
          </div>
          <div className="field">
            <label style={{ color: '#8b949e', fontSize: '13px', fontWeight: '600' }}>Card Holder Name</label>
            <input className="input" placeholder="John Doe" value={form.cardHolder}
              onChange={e => setForm({ ...form, cardHolder: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="field">
              <label style={{ color: '#8b949e', fontSize: '13px', fontWeight: '600' }}>Expiry Date</label>
              <input className="input" placeholder="MM/YY" value={form.expiry}
                onChange={e => setForm({ ...form, expiry: formatExpiry(e.target.value) })} required />
            </div>
            <div className="field">
              <label style={{ color: '#8b949e', fontSize: '13px', fontWeight: '600' }}>CVV</label>
              <input className="input" placeholder="•••" type="password" maxLength={4} value={form.cvv}
                onChange={e => setForm({ ...form, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} required />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', background: 'rgba(63,185,80,0.08)', borderRadius: '8px', border: '1px solid rgba(63,185,80,0.2)' }}>
            <Lock size={13} color="#3fb950" />
            <span style={{ fontSize: '12px', color: '#3fb950', fontFamily: 'Inter, sans-serif' }}>This is a simulated payment — no real money is charged</span>
          </div>
          <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }} disabled={loading}>
            {loading ? 'Processing...' : <><CreditCard size={16} /> Pay Now</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
