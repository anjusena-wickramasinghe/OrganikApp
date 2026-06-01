import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, Leaf, ArrowRight } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data);
      toast.success(`Welcome back, ${res.data.name}!`);
      if (res.data.role === 'Admin') navigate('/admin');
      else navigate(res.data.role === 'Farmer' ? '/farmer' : '/marketplace');
    } catch {
      toast.error('Invalid email or password');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.leafIcon}><Leaf size={28} color="#2d6a4f" /></div>
          <h2 style={s.leftTitle}>Fresh from the farm,<br />straight to you.</h2>
          <p style={s.leftSub}>Connect with certified organic farmers and get the freshest produce delivered.</p>
          <div style={s.features}>
            {['✅ Blockchain-verified organic certificates', '🌿 Direct from local farmers', '🛒 Easy ordering & bidding'].map((f, i) => (
              <div key={i} style={s.feature}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={s.right}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={s.card}>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.subtitle}>Sign in to your account</p>

          <form onSubmit={handleSubmit} style={s.form}>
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
                  id="password" name="password" autoComplete="current-password"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" style={s.btn} disabled={loading}>
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={15} /></>}
            </button>
          </form>

          <p style={s.footer}>Don't have an account? <Link to="/register" style={s.link}>Create one</Link></p>
          <p style={{ ...s.footer, marginTop: '10px' }}>Admin? <Link to="/admin-login" style={{ ...s.link, color: '#a78bfa' }}>Admin Login →</Link></p>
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
  features: { display: 'flex', flexDirection: 'column', gap: '12px' },
  feature: { fontSize: '14px', color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', background: '#0d1117' },
  card: { width: '100%', maxWidth: '400px', background: '#161b22', borderRadius: '20px', padding: '40px', boxShadow: '0 4px 32px rgba(0,0,0,0.5)', border: '1px solid #30363d' },
  title: { fontSize: '24px', fontWeight: '800', color: '#e6edf3', marginBottom: '6px' },
  subtitle: { color: '#8b949e', fontSize: '14px', marginBottom: '28px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  inputWrap: { position: 'relative' },
  icon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#484f58', zIndex: 1 },
  btn: { width: '100%', justifyContent: 'center', padding: '12px', marginTop: '4px', fontSize: '14px' },
  footer: { textAlign: 'center', marginTop: '24px', color: '#8b949e', fontSize: '14px' },
  link: { color: '#3fb950', fontWeight: '700' },
};
