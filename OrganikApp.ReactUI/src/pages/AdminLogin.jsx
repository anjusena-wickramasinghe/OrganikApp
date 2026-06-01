import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, Shield, AlertCircle } from 'lucide-react';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      if (res.data.role !== 'Admin') {
        toast.error('Access denied. Admin accounts only.');
        return;
      }
      login(res.data);
      toast.success(`Welcome, ${res.data.name}!`);
      navigate('/admin');
    } catch {
      toast.error('Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* Left Panel */}
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.shieldWrap}>
            <Shield size={36} color="#fff" />
          </div>
          <h2 style={s.leftTitle}>Admin Control<br />Panel</h2>
          <p style={s.leftSub}>Restricted access. Only authorized administrators can sign in here.</p>
          <div style={s.infoCards}>
            {[
              { icon: '👥', label: 'Manage Users', desc: 'View and remove all users' },
              { icon: '🌿', label: 'Manage Products', desc: 'Oversee all product listings' },
              { icon: '📦', label: 'Monitor Orders', desc: 'Track all platform orders' },
            ].map((item) => (
              <div key={item.label} style={s.infoCard}>
                <span style={s.infoIcon}>{item.icon}</span>
                <div>
                  <div style={s.infoLabel}>{item.label}</div>
                  <div style={s.infoDesc}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.right}>
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={s.card}
        >
          {/* Badge */}
          <div style={s.badge}>
            <Shield size={13} color="#a78bfa" />
            <span>Administrator Access</span>
          </div>

          <h1 style={s.title}>Admin Sign In</h1>
          <p style={s.subtitle}>Enter your admin credentials to continue</p>

          {/* Warning */}
          <div style={s.warning}>
            <AlertCircle size={14} color="#f59e0b" />
            <span>This portal is for admins only. Unauthorized access is prohibited.</span>
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            <div className="field">
              <label style={s.label}>Email address</label>
              <div style={s.inputWrap}>
                <Mail size={15} style={s.icon} />
                <input
                  className="input"
                  style={s.input}
                  placeholder="admin@organik.com"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label style={s.label}>Password</label>
              <div style={s.inputWrap}>
                <Lock size={15} style={s.icon} />
                <input
                  className="input"
                  style={s.input}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button type="submit" style={s.btn} disabled={loading}>
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <><Shield size={15} /><span>Sign In as Admin</span></>
              )}
            </button>
          </form>

          <p style={s.footer}>
            Not an admin?{' '}
            <a href="/login" style={s.link}>Go to regular login</a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex' },

  // Left
  left: {
    flex: 1,
    background: 'linear-gradient(160deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '60px 48px',
  },
  leftInner: { maxWidth: '380px' },
  shieldWrap: {
    width: '64px', height: '64px',
    background: 'rgba(255,255,255,0.12)',
    borderRadius: '18px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: '32px',
    boxShadow: '0 0 0 1px rgba(255,255,255,0.1)',
  },
  leftTitle: { fontSize: '34px', fontWeight: '800', color: '#fff', lineHeight: 1.2, marginBottom: '14px' },
  leftSub: { fontSize: '15px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, marginBottom: '36px' },
  infoCards: { display: 'flex', flexDirection: 'column', gap: '14px' },
  infoCard: {
    display: 'flex', alignItems: 'center', gap: '14px',
    background: 'rgba(255,255,255,0.07)',
    borderRadius: '12px', padding: '14px 16px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  infoIcon: { fontSize: '22px' },
  infoLabel: { fontSize: '13px', fontWeight: '700', color: '#fff', marginBottom: '2px' },
  infoDesc: { fontSize: '12px', color: 'rgba(255,255,255,0.5)' },

  // Right
  right: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 32px', background: '#0d1117',
  },
  card: {
    width: '100%', maxWidth: '420px',
    background: '#161b22',
    borderRadius: '20px', padding: '40px',
    boxShadow: '0 4px 40px rgba(0,0,0,0.6)',
    border: '1px solid #30363d',
  },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    background: 'rgba(167,139,250,0.12)',
    border: '1px solid rgba(167,139,250,0.25)',
    borderRadius: '20px', padding: '5px 12px',
    fontSize: '12px', fontWeight: '600', color: '#a78bfa',
    marginBottom: '20px',
  },
  title: { fontSize: '26px', fontWeight: '800', color: '#e6edf3', marginBottom: '6px' },
  subtitle: { color: '#8b949e', fontSize: '14px', marginBottom: '20px' },
  warning: {
    display: 'flex', alignItems: 'flex-start', gap: '8px',
    background: 'rgba(245,158,11,0.08)',
    border: '1px solid rgba(245,158,11,0.2)',
    borderRadius: '10px', padding: '12px 14px',
    fontSize: '12px', color: '#d97706',
    marginBottom: '24px', lineHeight: 1.5,
  },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#8b949e', display: 'block', marginBottom: '6px' },
  inputWrap: { position: 'relative' },
  icon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#484f58', zIndex: 1 },
  input: { paddingLeft: '38px', width: '100%' },
  btn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '13px', marginTop: '4px',
    background: 'linear-gradient(135deg, #6d28d9, #7c3aed)',
    color: '#fff', border: 'none', borderRadius: '10px',
    fontSize: '14px', fontWeight: '700', cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(109,40,217,0.4)',
    transition: 'opacity 0.15s',
  },
  footer: { textAlign: 'center', marginTop: '24px', color: '#8b949e', fontSize: '13px' },
  link: { color: '#a78bfa', fontWeight: '700', textDecoration: 'none' },
};
