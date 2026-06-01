import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { ShoppingBag, LayoutDashboard, Package, Gavel, LogOut, Leaf, Shield, Link2, Menu, X, Truck } from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (path) => location.pathname === path;

  const links = [
    { to: '/marketplace', icon: <ShoppingBag size={15} />, label: 'Marketplace', show: true },
    { to: '/blockchain', icon: <Link2 size={15} />, label: 'Blockchain', show: true },
    { to: '/farmer', icon: <LayoutDashboard size={15} />, label: 'Dashboard', show: user?.role?.toLowerCase() === 'farmer' },
    { to: '/delivery', icon: <Truck size={15} />, label: 'Delivery', show: user?.role?.toLowerCase() === 'farmer' },
    { to: '/orders', icon: <Package size={15} />, label: 'My Orders', show: user?.role?.toLowerCase() === 'buyer' },
    { to: '/bids', icon: <Gavel size={15} />, label: 'Bids', show: !!user },
    { to: '/admin', icon: <Shield size={15} />, label: 'Admin', show: user?.role?.toLowerCase() === 'admin' },
  ].filter(l => l.show);

  return (
    <>
      <nav style={s.nav}>
        <Link to="/" style={s.brand}>
          <div style={s.logoBox}><Leaf size={18} color="#3fb950" /></div>
          <span style={s.brandText}>OrganikApp</span>
        </Link>

        {/* Desktop links */}
        <div style={s.links} className="nav-links">
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{ ...s.navLink, ...(isActive(l.to) ? s.navLinkActive : {}) }}>
              {l.icon}{l.label}
            </Link>
          ))}
        </div>

        {/* Desktop right */}
        <div style={{ ...s.right, display: 'flex' }} className="nav-desktop-right">
          {user ? (
            <>
              <NotificationBell />
              <div style={s.userBadge}>
                <div style={s.avatar}>{user.name[0].toUpperCase()}</div>
                <div style={s.userInfo}>
                  <div style={s.userName}>{user.name}</div>
                  <div style={s.userRole}>{user.role}</div>
                </div>
              </div>
              <button onClick={() => { logout(); navigate('/login'); }} style={s.logoutBtn} title="Logout">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <div style={s.authLinks}>
              <Link to="/login" style={s.loginBtn}>Login</Link>
              <Link to="/register" style={s.registerBtn}>Get Started</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button style={s.hamburger} className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={s.mobileMenu} className="nav-mobile-panel">
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{ ...s.mobileLink, ...(isActive(l.to) ? s.mobileLinkActive : {}) }}
              onClick={() => setMenuOpen(false)}>
              {l.icon}{l.label}
            </Link>
          ))}
          <div style={s.mobileDivider} />
          {user ? (
            <div style={s.mobileUser}>
              <div style={s.avatar}>{user.name[0].toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <div style={s.userName}>{user.name}</div>
                <div style={s.userRole}>{user.role}</div>
              </div>
              <button onClick={() => { logout(); navigate('/login'); setMenuOpen(false); }} style={s.logoutBtn}>
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div style={s.mobileAuth}>
              <Link to="/login" style={{ ...s.registerBtn, textAlign: 'center' }} onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" style={{ ...s.registerBtn, textAlign: 'center' }} onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}

const s = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 24px', height: '60px',
    background: '#161b22', borderBottom: '1px solid #30363d',
    position: 'sticky', top: 0, zIndex: 100,
    boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
  },
  brand: { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', flexShrink: 0 },
  logoBox: { width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(46,160,67,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandText: { fontSize: '17px', fontWeight: '800', color: '#e6edf3', letterSpacing: '-0.3px' },
  links: { display: 'flex', gap: '2px', alignItems: 'center' },
  navLink: { display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 13px', borderRadius: '8px', color: '#8b949e', fontSize: '13px', fontWeight: '500', transition: 'all 0.15s', textDecoration: 'none', whiteSpace: 'nowrap' },
  navLinkActive: { background: 'rgba(46,160,67,0.15)', color: '#3fb950', fontWeight: '600' },
  right: { alignItems: 'center', gap: '10px' },
  userBadge: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 12px', background: '#21262d', borderRadius: '10px', border: '1px solid #30363d' },
  userInfo: { display: 'flex', flexDirection: 'column' },
  avatar: { width: '30px', height: '30px', borderRadius: '50%', background: 'linear-gradient(135deg, #2ea043, #3fb950)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: 'white', flexShrink: 0 },
  userName: { fontSize: '13px', fontWeight: '600', color: '#e6edf3' },
  userRole: { fontSize: '11px', color: '#484f58' },
  logoutBtn: { background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.3)', color: '#f85149', padding: '7px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.15s' },
  authLinks: { display: 'flex', gap: '8px', alignItems: 'center' },
  loginBtn: { padding: '7px 16px', borderRadius: '8px', color: '#3fb950', fontSize: '13px', fontWeight: '600', border: '1.5px solid #2ea043', background: 'transparent' },
  registerBtn: { padding: '7px 16px', borderRadius: '8px', background: '#2ea043', color: 'white', fontSize: '13px', fontWeight: '600', border: 'none', cursor: 'pointer', display: 'block' },
  hamburger: { display: 'none', background: 'transparent', border: 'none', color: '#e6edf3', cursor: 'pointer', padding: '6px' },
  mobileMenu: { background: '#161b22', borderBottom: '1px solid #30363d', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', position: 'sticky', top: '60px', zIndex: 99 },
  mobileLink: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', borderRadius: '8px', color: '#8b949e', fontSize: '14px', fontWeight: '500', textDecoration: 'none' },
  mobileLinkActive: { background: 'rgba(46,160,67,0.15)', color: '#3fb950', fontWeight: '600' },
  mobileDivider: { height: '1px', background: '#30363d', margin: '8px 0' },
  mobileUser: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px' },
  mobileAuth: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 0' },
};
