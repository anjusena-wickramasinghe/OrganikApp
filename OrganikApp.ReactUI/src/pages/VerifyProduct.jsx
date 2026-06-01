import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Shield, CheckCircle, XCircle, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

// Works from both browser and phone on same WiFi
const verifyApi = axios.create({
  baseURL: window.location.hostname === 'localhost'
    ? 'http://localhost:5018/api'
    : 'http://192.168.249.26:5018/api'
});

function QRImage({ value, size = 180 }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=000000&margin=10`;
  return <img src={url} alt="QR Code" width={size} height={size} style={{ borderRadius: '8px', display: 'block' }} />;
}

export default function VerifyProduct() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const verifyUrl = `http://192.168.249.26:5173/verify/${id}`;

  useEffect(() => {
    verifyApi.get(`/product/${id}`)
      .then(res => { setProduct(res.data); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d1117' }}>
      <div style={{ textAlign: 'center', color: '#8b949e' }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>⛓️</div>
        <div>Verifying certificate...</div>
      </div>
    </div>
  );

  if (error || !product) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d1117' }}>
      <div style={{ textAlign: 'center', color: '#f85149' }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>❌</div>
        <div>Product not found.</div>
      </div>
    </div>
  );

  const isVerified = product.isOrganicCertified && product.certificateHash;

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117', padding: '20px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ maxWidth: '600px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>🌿</div>
          <div style={{ fontSize: '20px', fontWeight: '800', color: '#e6edf3', fontFamily: 'Inter, sans-serif' }}>OrganikApp</div>
          <div style={{ fontSize: '13px', color: '#8b949e', fontFamily: 'Inter, sans-serif' }}>Organic Certificate Verification</div>
        </div>

        {/* Status Banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '16px 20px', borderRadius: '14px', marginBottom: '20px',
          background: isVerified ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)',
          border: `1.5px solid ${isVerified ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`,
          fontFamily: 'Inter, sans-serif'
        }}>
          {isVerified ? <CheckCircle size={28} color="#3fb950" /> : <XCircle size={28} color="#f85149" />}
          <div>
            <div style={{ fontWeight: '800', fontSize: '17px', color: isVerified ? '#3fb950' : '#f85149' }}>
              {isVerified ? '✅ Organic Certified' : '❌ Not Certified'}
            </div>
            <div style={{ fontSize: '13px', color: '#8b949e', marginTop: '2px' }}>
              {isVerified ? 'Verified blockchain certificate' : 'No organic certification found'}
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '14px', padding: '20px', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(63,185,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf size={18} color="#3fb950" />
            </div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: '#e6edf3' }}>Product Details</div>
          </div>
          {[
            { label: 'Product', value: product.name },
            { label: 'Farmer', value: product.farmerName },
            { label: 'Price', value: `$${product.price}` },
            { label: 'Stock', value: `${product.quantity} units` },
            { label: 'Certified', value: isVerified ? '🌿 Yes' : '❌ No' },
          ].map(row => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #21262d' }}>
              <span style={{ fontSize: '13px', color: '#8b949e' }}>{row.label}</span>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#e6edf3' }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Certificate Hash */}
        {isVerified && (
          <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '14px', padding: '20px', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Shield size={15} color="#3fb950" />
              <span style={{ fontWeight: '700', color: '#e6edf3', fontSize: '14px' }}>Blockchain Certificate Hash</span>
            </div>
            <div style={{ background: '#21262d', padding: '12px', borderRadius: '8px', border: '1px solid #30363d', wordBreak: 'break-all', fontFamily: 'monospace', fontSize: '11px', color: '#3fb950', lineHeight: 1.6 }}>
              {product.certificateHash}
            </div>
            <div style={{ fontSize: '12px', color: '#484f58', marginTop: '8px' }}>
              This hash is immutably stored on the blockchain ledger.
            </div>
          </div>
        )}

        {/* QR Code */}
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '14px', padding: '20px', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
          <div style={{ fontWeight: '700', fontSize: '14px', color: '#e6edf3', marginBottom: '16px' }}>Share Verification</div>
          <div style={{ display: 'inline-block', background: '#fff', padding: '12px', borderRadius: '12px' }}>
            <QRImage value={verifyUrl} size={160} />
          </div>
          <div style={{ fontSize: '12px', color: '#484f58', marginTop: '12px' }}>
            Scan to verify on another device
          </div>
        </div>

      </motion.div>
    </div>
  );
}
