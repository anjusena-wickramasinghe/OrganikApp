import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Leaf, ArrowRight } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Buyer' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data);
      toast.success('Account created!');
      navigate(res.data.role === 'Farmer' ? '/farmer' : '/marketplace');
    } catch {
      toast.error('Registration failed. Email may already be used.');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.leafIcon}><Leaf size={28} color="#2d6a4f" /></div>
          <h2 style={s.leftTitle}>Join the organic<br />marketplace.</h2>
          <p style={s.leftSub}>Whether you're a farmer or a buyer, OrganikApp connects you with the best organic produce.</p>
          <div style={s.roles}>
            <div style={s.roleInfo}>
              <span style={s.roleEmoji}>👨‍🌾</span>
              <div><div style={s.roleTitle}>Farmers</div><div style={s.roleSub}>List products, manage bids, get certified</div></div>
            </div>
            <div style={s.roleInfo}>
              <span style={s.roleEmoji}>🛒</span>
              <div><div style={s.roleTitle}>Buyers</div><div style={s.roleSub}>Browse, order, and bid on fresh produce</div></div>
            </div>
          </div>
        </div>
      </div>

      <div style={s.right}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={s.card}>
          <h1 style={s.title}>Create account</h1>
          <p style={s.subtitle}>Join thousands of organic enthusiasts</p>

          <div style={s.roleToggle}>
            {['Buyer', 'Farmer'].map(role => (
              <button key={role} type="button" onClick={() => setForm({ ...form, role })}
                style={{ ...s.roleBtn, ...(form.role === role ? s.roleBtnActive : {}) }}>
                {role === 'Buyer' ? '🛒' : '👨‍🌾'} {role}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            <div className="field">
              <label>Full name</label>
              <div style={s.inputWrap}>
                <User size={15} style={s.icon} />
                <input className="input" style={{ paddingLeft: '38px' }} placeholder="Your name"
                  id="name" name="name" autoComplete="name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
            </div>
            <div className="field">
              <label>Email address</label>
              <div style={s.inputWrap}>
                <Mail size={15} style={s.icon} />
                <input className="input" style={{ paddingLeft: '38px' }} placeholder="you@example.com" type="email"
                  id="email" name="email" autoComplete="email"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div className="field">
              <label>Password</label>
              <div style={s.inputWrap}>
                <Lock size={15} style={s.icon} />
                <input className="input" style={{ paddingLeft: '38px' }} placeholder="••••••••" type="password"
                  id="password" name="password" autoComplete="new-password"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" style={s.btn} disabled={loading}>
              {loading ? 'Creating...' : <><span>Create Account</span><ArrowRight size={15} /></>}
            </button>
          </form>

          <p style={s.footer}>Already have an account? <Link to="/login" style={s.link}>Sign in</Link></p>
        </motion.div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex' },
  left: { flex: 1, background: 'linear-gradient(160deg, #1b4332 0%, #2d6a4f 60%, #52b788 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 48px' },
  leftInner: { maxWidth: '380px' },
  leafIcon: { width: '52px', height: '52px', background: 'rgba(255,255,255,0.15)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' },
  leftTitle: { fontSize: '32px', fontWeight: '800', color: '#fff', lineHeight: 1.25, marginBottom: '16px' },
  leftSub: { fontSize: '15px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: '32px' },
  roles: { display: 'flex', flexDirection: 'column', gap: '16px' },
  roleInfo: { display: 'flex', alignItems: 'center', gap: '14px' },
  roleEmoji: { fontSize: '28px' },
  roleTitle: { fontSize: '14px', fontWeight: '700', color: '#fff', marginBottom: '2px' },
  roleSub: { fontSize: '13px', color: 'rgba(255,255,255,0.6)' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', background: '#0d1117' },
  card: { width: '100%', maxWidth: '420px', background: '#161b22', borderRadius: '20px', padding: '40px', boxShadow: '0 4px 32px rgba(0,0,0,0.5)', border: '1px solid #30363d' },
  title: { fontSize: '24px', fontWeight: '800', color: '#e6edf3', marginBottom: '6px' },
  subtitle: { color: '#8b949e', fontSize: '14px', marginBottom: '24px' },
  roleToggle: { display: 'flex', gap: '8px', marginBottom: '24px' },
  roleBtn: { flex: 1, padding: '10px', borderRadius: '10px', border: '1.5px solid #30363d', background: '#21262d', color: '#8b949e', cursor: 'pointer', fontSize: '13px', fontWeight: '600', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif' },
  roleBtnActive: { background: 'rgba(46,160,67,0.15)', border: '1.5px solid #2ea043', color: '#3fb950' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  inputWrap: { position: 'relative' },
  icon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#484f58', zIndex: 1 },
  btn: { width: '100%', justifyContent: 'center', padding: '12px', marginTop: '4px', fontSize: '14px' },
  footer: { textAlign: 'center', marginTop: '24px', color: '#8b949e', fontSize: '14px' },
  link: { color: '#3fb950', fontWeight: '700' },
};
