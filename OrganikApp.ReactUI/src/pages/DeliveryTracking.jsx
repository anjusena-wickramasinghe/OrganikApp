import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import * as signalR from '@microsoft/signalr';
import api from '../api';
import { Package, MapPin, Clock, CheckCircle, Truck } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.flyTo(position, 14, { duration: 1.5 }); }, [position]);
  return null;
}

const statusConfig = {
  Pending: { color: '#f0883e', icon: <Clock size={16} />, label: 'Order Pending' },
  Shipped: { color: '#60a5fa', icon: <Truck size={16} />, label: 'Out for Delivery' },
  Delivered: { color: '#3fb950', icon: <CheckCircle size={16} />, label: 'Delivered' },
};

export default function DeliveryTracking() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState('Waiting for location update...');
  const [status, setStatus] = useState('Pending');
  const [connected, setConnected] = useState(false);
  const [updates, setUpdates] = useState([]);
  const connectionRef = useRef(null);

  useEffect(() => {
    api.get(`/order/buyer/0`).catch(() => {});
    // Load order details
    api.get(`/order/${orderId}`).then(res => {
      setOrder(res.data);
      setStatus(res.data.status);
      if (res.data.deliveryLat && res.data.deliveryLng) {
        setPosition([res.data.deliveryLat, res.data.deliveryLng]);
        setAddress(res.data.deliveryAddress || 'Location updated');
      }
    }).catch(() => {});

    // Connect to SignalR
    const connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5018/hubs/delivery', {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    connection.on('LocationUpdated', (data) => {
      if (data.orderId === parseInt(orderId)) {
        setPosition([data.lat, data.lng]);
        setAddress(data.address);
        setUpdates(prev => [{
          time: new Date(data.timestamp).toLocaleTimeString(),
          text: `📍 Location: ${data.address}`,
          color: '#60a5fa'
        }, ...prev.slice(0, 9)]);
      }
    });

    connection.on('StatusUpdated', (data) => {
      if (data.orderId === parseInt(orderId)) {
        setStatus(data.status);
        setUpdates(prev => [{
          time: new Date(data.timestamp).toLocaleTimeString(),
          text: `📦 Status changed to: ${data.status}`,
          color: '#3fb950'
        }, ...prev.slice(0, 9)]);
      }
    });

    connection.start()
      .then(() => setConnected(true))
      .catch(() => setConnected(false));

    connectionRef.current = connection;
    return () => connection.stop();
  }, [orderId]);

  const st = statusConfig[status] || statusConfig.Pending;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🚚 Live Delivery Tracking</h1>
          <p className="page-sub">Order #{orderId} — Real-time updates</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', background: connected ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)', border: `1px solid ${connected ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`, color: connected ? '#3fb950' : '#f85149' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: connected ? '#3fb950' : '#f85149', animation: connected ? 'pulse 2s infinite' : 'none' }} />
          {connected ? 'Live' : 'Connecting...'}
        </div>
      </div>

      {/* Status Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['Pending', 'Shipped', 'Delivered'].map((s, i) => {
          const cfg = statusConfig[s];
          const isActive = s === status;
          const isPast = ['Pending', 'Shipped', 'Delivered'].indexOf(s) < ['Pending', 'Shipped', 'Delivered'].indexOf(status);
          return (
            <div key={s} style={{ flex: 1, minWidth: '120px', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '10px', background: isActive ? `${cfg.color}20` : isPast ? 'rgba(63,185,80,0.08)' : 'var(--surface)', border: `1.5px solid ${isActive ? cfg.color : isPast ? 'rgba(63,185,80,0.3)' : 'var(--border)'}`, color: isActive ? cfg.color : isPast ? '#3fb950' : 'var(--text2)' }}>
              {cfg.icon}
              <span style={{ fontSize: '13px', fontWeight: '600' }}>{cfg.label}</span>
              {(isActive || isPast) && <CheckCircle size={14} style={{ marginLeft: 'auto' }} />}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px' }}>
        {/* Map */}
        <div className="card" style={{ overflow: 'hidden', borderRadius: '14px', minHeight: '420px' }}>
          <MapContainer
            center={position || [7.8731, 80.7718]}
            zoom={position ? 14 : 7}
            style={{ height: '420px', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            {position && (
              <Marker position={position} icon={deliveryIcon}>
                <Popup>
                  <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px' }}>
                    <strong>🚚 Delivery Agent</strong><br />
                    {address}
                  </div>
                </Popup>
              </Marker>
            )}
            {position && <MapUpdater position={position} />}
          </MapContainer>
          {!position && (
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', color: '#8b949e', pointerEvents: 'none' }}>
              <MapPin size={32} style={{ marginBottom: '8px', opacity: 0.4 }} />
              <div style={{ fontSize: '13px' }}>Waiting for delivery agent location...</div>
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Current Location */}
          <div className="card" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <MapPin size={16} color="#60a5fa" />
              <span style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text)' }}>Current Location</span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text2)', lineHeight: 1.6 }}>{address}</div>
            {position && (
              <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text3)', fontFamily: 'monospace' }}>
                {position[0].toFixed(6)}, {position[1].toFixed(6)}
              </div>
            )}
          </div>

          {/* Order Info */}
          <div className="card" style={{ padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Package size={16} color="#3fb950" />
              <span style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text)' }}>Order Info</span>
            </div>
            {order && [
              { label: 'Order ID', value: `#${order.id}` },
              { label: 'Total', value: `$${order.totalAmount}` },
              { label: 'Status', value: status },
              { label: 'Items', value: `${order.items?.length} item(s)` },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text2)' }}>{row.label}</span>
                <span style={{ fontWeight: '600', color: 'var(--text)' }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Live Updates */}
          <div className="card" style={{ padding: '18px', flex: 1 }}>
            <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text)', marginBottom: '12px' }}>
              📡 Live Updates
            </div>
            {updates.length === 0 ? (
              <div style={{ fontSize: '13px', color: 'var(--text3)', textAlign: 'center', padding: '20px 0' }}>
                Waiting for updates...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {updates.map((u, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', fontSize: '12px' }}>
                    <span style={{ color: 'var(--text3)', whiteSpace: 'nowrap' }}>{u.time}</span>
                    <span style={{ color: u.color }}>{u.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @media (max-width: 768px) {
          .tracking-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
