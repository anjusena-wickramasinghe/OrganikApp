import { useEffect, useState, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import api from '../api';
import { useAuth } from '../AuthContext';
import toast from 'react-hot-toast';
import { MapPin, Truck, CheckCircle, Navigation } from 'lucide-react';

export default function FarmerDelivery() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('Shipped');
  const [connected, setConnected] = useState(false);
  const [tracking, setTracking] = useState(false);
  const connectionRef = useRef(null);
  const watchRef = useRef(null);

  useEffect(() => {
    api.get('/order/all-orders')
      .then(res => {
        setOrders(res.data);
      })
      .catch(err => {
        console.error('Orders error:', err.response?.data || err.message);
        toast.error('Failed to load orders: ' + (err.response?.data?.message || err.response?.status || err.message));
      });

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5018/hubs/delivery', {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    connection.start()
      .then(() => setConnected(true))
      .catch(() => setConnected(false));

    connectionRef.current = connection;
    return () => { connection.stop(); stopTracking(); };
  }, []);

  const sendLocation = async (latitude, longitude, addr) => {
    if (!selectedOrder || !connectionRef.current) return;
    try {
      await connectionRef.current.invoke('UpdateLocation', parseInt(selectedOrder), latitude, longitude, addr || address);
      await api.patch(`/order/${selectedOrder}/location`, { lat: latitude, lng: longitude, address: addr || address });
    } catch (err) { console.error(err); }
  };

  const startTracking = () => {
    if (!selectedOrder) return toast.error('Select an order first');
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setTracking(true);
    toast.success('Live tracking started!');
    watchRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude.toFixed(6));
        setLng(longitude.toFixed(6));
        // Reverse geocode using free API
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const addr = data.display_name?.split(',').slice(0, 3).join(',') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setAddress(addr);
          await sendLocation(latitude, longitude, addr);
        } catch {
          await sendLocation(latitude, longitude, `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }
      },
      (err) => toast.error('Location error: ' + err.message),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  };

  const stopTracking = () => {
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    setTracking(false);
  };

  const sendManualLocation = async () => {
    if (!selectedOrder) return toast.error('Select an order first');
    if (!lat || !lng) return toast.error('Enter coordinates');
    await sendLocation(parseFloat(lat), parseFloat(lng), address);
    toast.success('Location sent!');
  };

  const updateStatus = async () => {
    if (!selectedOrder) return toast.error('Select an order first');
    try {
      await connectionRef.current.invoke('UpdateStatus', parseInt(selectedOrder), status);
      await api.patch(`/order/${selectedOrder}/status`, { status });
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🚚 Delivery Management</h1>
          <p className="page-sub">Update real-time delivery location for buyers</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', background: connected ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)', border: `1px solid ${connected ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`, color: connected ? '#3fb950' : '#f85149' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: connected ? '#3fb950' : '#f85149' }} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Select Order */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={16} color="#3fb950" /> Select Order
          </div>
          <div className="field">
            <label>Order to Track</label>
            <select className="input" value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)}>
              <option value="">-- Select an order --</option>
              {orders.map(o => (
                <option key={o.id} value={o.id}>Order #{o.id} — ${o.totalAmount} — {o.status}</option>
              ))}
            </select>
          </div>
          {selectedOrder && (
            <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(63,185,80,0.08)', borderRadius: '8px', border: '1px solid rgba(63,185,80,0.2)', fontSize: '13px', color: '#3fb950' }}>
              ✅ Tracking Order #{selectedOrder}
            </div>
          )}
        </div>

        {/* Update Status */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={16} color="#60a5fa" /> Update Status
          </div>
          <div className="field" style={{ marginBottom: '16px' }}>
            <label>Delivery Status</label>
            <select className="input" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="Pending">Pending</option>
              <option value="Shipped">Shipped — Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={updateStatus}>
            <CheckCircle size={15} /> Send Status Update
          </button>
        </div>

        {/* GPS Auto Tracking */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Navigation size={16} color="#f0883e" /> GPS Auto Tracking
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '16px', lineHeight: 1.6 }}>
            Uses your device GPS to automatically send live location updates to the buyer every few seconds.
          </p>
          {lat && lng && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', background: 'var(--surface2)', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace', color: 'var(--text2)' }}>
              📍 {lat}, {lng}<br />
              <span style={{ color: 'var(--text3)' }}>{address}</span>
            </div>
          )}
          {!tracking ? (
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={startTracking}>
              <Navigation size={15} /> Start Live Tracking
            </button>
          ) : (
            <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center' }} onClick={stopTracking}>
              ⏹ Stop Tracking
            </button>
          )}
        </div>

        {/* Manual Location */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={16} color="#a78bfa" /> Manual Location
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="field">
              <label>Latitude</label>
              <input className="input" placeholder="e.g. 6.9271" value={lat} onChange={e => setLat(e.target.value)} />
            </div>
            <div className="field">
              <label>Longitude</label>
              <input className="input" placeholder="e.g. 79.8612" value={lng} onChange={e => setLng(e.target.value)} />
            </div>
            <div className="field">
              <label>Address</label>
              <input className="input" placeholder="e.g. Colombo, Sri Lanka" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
            <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={sendManualLocation}>
              <MapPin size={15} /> Send Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Package({ size, color }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
}
