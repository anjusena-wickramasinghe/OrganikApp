import { useEffect, useState, useRef } from 'react';
import { Bell, X, Check, Package, Gavel, CreditCard, Truck, Info } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';

const typeConfig = {
  Order:   { icon: <Package size={14} />,   color: '#3fb950', bg: 'rgba(63,185,80,0.1)'   },
  Bid:     { icon: <Gavel size={14} />,     color: '#f0883e', bg: 'rgba(240,136,62,0.1)'  },
  Payment: { icon: <CreditCard size={14} />, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  Delivery:{ icon: <Truck size={14} />,     color: '#60a5fa', bg: 'rgba(96,165,250,0.1)'  },
  Info:    { icon: <Info size={14} />,      color: '#8b949e', bg: 'rgba(139,148,158,0.1)' },
};

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const load = async () => {
    try {
      const [nRes, uRes] = await Promise.all([
        api.get('/notification'),
        api.get('/notification/unread-count')
      ]);
      setNotifications(nRes.data);
      setUnread(uRes.data.count);
    } catch {}
  };

  useEffect(() => {
    if (!user) return;
    load();
    const interval = setInterval(load, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, [user]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch('/notification/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnread(0);
    } catch {}
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notification/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnread(prev => Math.max(0, prev - 1));
    } catch {}
  };

  if (!user) return null;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button onClick={() => setOpen(!open)} style={s.bell}>
        <Bell size={18} />
        {unread > 0 && (
          <span style={s.badge}>{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={s.dropdown}>
          <div style={s.header}>
            <span style={s.headerTitle}>🔔 Notifications</span>
            {unread > 0 && (
              <button style={s.markAllBtn} onClick={markAllRead}>
                <Check size={12} /> Mark all read
              </button>
            )}
          </div>

          <div style={s.list}>
            {notifications.length === 0 ? (
              <div style={s.empty}>No notifications yet</div>
            ) : (
              notifications.slice(0, 20).map(n => {
                const cfg = typeConfig[n.type] || typeConfig.Info;
                return (
                  <div key={n.id} style={{ ...s.item, background: n.isRead ? 'transparent' : 'rgba(63,185,80,0.04)' }}
                    onClick={() => !n.isRead && markRead(n.id)}>
                    <div style={{ ...s.iconBox, background: cfg.bg, color: cfg.color }}>
                      {cfg.icon}
                    </div>
                    <div style={s.content}>
                      <div style={{ ...s.title, color: n.isRead ? '#8b949e' : '#e6edf3' }}>{n.title}</div>
                      <div style={s.message}>{n.message}</div>
                      <div style={s.time}>{new Date(n.createdAt).toLocaleString()}</div>
                    </div>
                    {!n.isRead && <div style={s.dot} />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  bell: { position: 'relative', background: '#21262d', border: '1px solid #30363d', color: '#e6edf3', padding: '7px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  badge: { position: 'absolute', top: '-6px', right: '-6px', background: '#f85149', color: '#fff', fontSize: '10px', fontWeight: '700', borderRadius: '999px', minWidth: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', fontFamily: 'Inter, sans-serif' },
  dropdown: { position: 'absolute', right: 0, top: '44px', width: '360px', background: '#161b22', border: '1px solid #30363d', borderRadius: '14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid #30363d' },
  headerTitle: { fontSize: '14px', fontWeight: '700', color: '#e6edf3', fontFamily: 'Inter, sans-serif' },
  markAllBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: 'transparent', border: 'none', color: '#3fb950', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Inter, sans-serif' },
  list: { maxHeight: '400px', overflowY: 'auto' },
  empty: { padding: '32px', textAlign: 'center', color: '#484f58', fontSize: '13px', fontFamily: 'Inter, sans-serif' },
  item: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 16px', borderBottom: '1px solid #21262d', cursor: 'pointer', transition: 'background 0.15s' },
  iconBox: { width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' },
  content: { flex: 1, minWidth: 0 },
  title: { fontSize: '13px', fontWeight: '600', marginBottom: '3px', fontFamily: 'Inter, sans-serif' },
  message: { fontSize: '12px', color: '#8b949e', lineHeight: 1.5, fontFamily: 'Inter, sans-serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  time: { fontSize: '11px', color: '#484f58', marginTop: '4px', fontFamily: 'Inter, sans-serif' },
  dot: { width: '8px', height: '8px', borderRadius: '50%', background: '#3fb950', flexShrink: 0, marginTop: '6px' },
};
