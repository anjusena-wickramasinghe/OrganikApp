import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Clock, Truck, CheckCircle, MapPin, ChevronDown, ChevronUp } from 'lucide-react';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY || '';

const statusConfig = {
  Pending: { color: '#f0883e', bg: 'rgba(240,136,62,0.1)', border: 'rgba(240,136,62,0.3)', icon: <Clock size={13} /> },
  Shipped: { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.3)', icon: <Truck size={13} /> },
  Delivered: { color: '#3fb950', bg: 'rgba(63,185,80,0.1)', border: 'rgba(63,185,80,0.3)', icon: <CheckCircle size={13} /> },
};

function MapEmbed({ lat, lng, address }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (!lat || !lng) return;

    const initMap = () => {
      if (!mapRef.current || mapInstance.current) return;
      const center = { lat, lng };
      mapInstance.current = new window.google.maps.Map(mapRef.current, {
        center, zoom: 14,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#1d2330' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#8b949e' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#30363d' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0d1117' }] },
        ],
      });
      new window.google.maps.Marker({
        position: center,
        map: mapInstance.current,
        title: address || 'Delivery Location',
        icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 10, fillColor: '#3fb950', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2 },
      });
    };

    if (window.google?.maps) {
      initMap();
    } else if (MAPS_API_KEY) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}`;
      script.async = true;
      script.onload = initMap;
      document.head.appendChild(script);
    }
  }, [lat, lng]);

  if (!lat || !lng) {
    return (
      <div style={ms.noLocation}>
        <MapPin size={20} color="var(--text3)" />
        <span>No delivery location set yet</span>
      </div>
    );
  }

  if (!MAPS_API_KEY) {
    return (
      <div style={ms.noLocation}>
        <MapPin size={16} color="var(--accent)" />
        <span style={{ color: 'var(--text2)', fontSize: 13 }}>
          📍 Location: {lat.toFixed(4)}, {lng.toFixed(4)}
          {address && <><br />{address}</>}
        </span>
      </div>
    );
  }

  return <div ref={mapRef} style={ms.map} />;
}

const ms = {
  map: { width: '100%', height: 220, borderRadius: 10, marginTop: 12 },
  noLocation: { display: 'flex', alignItems: 'center', gap: 8, padding: '16px', color: 'var(--text3)', fontSize: 13, background: 'var(--surface2)', borderRadius: 10, marginTop: 12 },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      api.get('/order/my')
        .then(res => { setOrders(res.data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, []);

  const toggle = (id) => setExpanded(prev => prev === id ? null : id);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Orders</h1>
          <p className="page-sub">{orders.length} orders total</p>
        </div>
      </div>

      {loading && <div style={s.empty}>Loading orders...</div>}
      {!loading && orders.length === 0 && (
        <div className="empty-state card">
          <div className="empty-icon">🛒</div>
          <h3 style={{ fontWeight: 700, color: '#e6edf3', marginBottom: 6 }}>No orders yet</h3>
          <p>Visit the marketplace to place your first order!</p>
        </div>
      )}

      <div style={s.list}>
        {orders.map((o, i) => {
          const status = statusConfig[o.status] || statusConfig.Pending;
          const isOpen = expanded === o.id;
          return (
            <motion.div key={o.id} className="card" style={s.card}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <div style={s.cardHeader}>
                <div style={s.orderInfo}>
                  <div style={s.orderIcon}><Package size={16} color="#3fb950" /></div>
                  <div>
                    <div style={s.orderId}>Order #{o.id}</div>
                    <div style={s.date}>{new Date(o.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ ...s.statusBadge, background: status.bg, color: status.color, border: `1.5px solid ${status.border}` }}>
                    {status.icon} {o.status}
                  </div>
                  <button style={s.expandBtn} onClick={() => toggle(o.id)}>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>

              <div style={s.items}>
                {o.items.map((item, j) => (
                  <span key={j} className="badge badge-gray">Product #{item.productId} × {item.quantity}</span>
                ))}
              </div>

              <div style={s.totalRow}>
                <span style={s.totalLabel}>Total Amount</span>
                <span style={s.totalValue}>₹{o.totalAmount}</span>
              </div>

              {/* Delivery Tracking Panel */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <MapPin size={14} color="var(--accent)" />
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Delivery Tracking</span>
                        <Link to={`/track/${o.id}`} style={{ marginLeft: 'auto', fontSize: 12, color: '#60a5fa', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                          🔴 Live Track
                        </Link>
                      </div>
                      {o.status === 'Pending' && (
                        <Link to={`/payment/${o.id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', color: '#fff', borderRadius: '8px', fontSize: '13px', fontWeight: '700', textDecoration: 'none', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>
                          💳 Pay Now
                        </Link>
                      )}
                      {o.deliveryAddress && (
                        <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 4 }}>📍 {o.deliveryAddress}</div>
                      )}
                      <MapEmbed lat={o.deliveryLat} lng={o.deliveryLng} address={o.deliveryAddress} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const s = {
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  card: { padding: 22 },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  orderInfo: { display: 'flex', alignItems: 'center', gap: 12 },
  orderIcon: { width: 38, height: 38, borderRadius: 10, background: 'rgba(63,185,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  orderId: { fontSize: 15, fontWeight: 700, color: '#e6edf3' },
  date: { fontSize: 12, color: '#484f58', marginTop: 2 },
  statusBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600 },
  expandBtn: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: 'var(--text2)', display: 'flex', alignItems: 'center' },
  items: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 },
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #30363d', paddingTop: 14 },
  totalLabel: { fontSize: 13, color: '#8b949e' },
  totalValue: { fontSize: 22, fontWeight: 800, color: '#3fb950' },
  empty: { textAlign: 'center', color: '#484f58', padding: 60, fontSize: 16 },
};
