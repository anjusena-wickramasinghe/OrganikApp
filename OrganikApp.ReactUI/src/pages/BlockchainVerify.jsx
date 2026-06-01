import { useEffect, useState } from 'react';
import api from '../api';
import { motion } from 'framer-motion';
import { Shield, CheckCircle, XCircle } from 'lucide-react';

export default function BlockchainVerify() {
  const [chain, setChain] = useState([]);
  const [isValid, setIsValid] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/certificate/chain'),
      api.get('/certificate/chain/validate')
    ]).then(([c, v]) => {
      setChain(c.data);
      setIsValid(v.data.isValid);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">⛓️ Blockchain Ledger</h1>
          <p className="page-sub">{chain.length} blocks — immutable organic certificate chain</p>
        </div>
        {isValid !== null && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 18px', borderRadius: '10px', fontWeight: '700', fontSize: '14px',
            background: isValid ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)',
            border: `1.5px solid ${isValid ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`,
            color: isValid ? '#3fb950' : '#f85149'
          }}>
            {isValid ? <CheckCircle size={16} /> : <XCircle size={16} />}
            {isValid ? 'Chain Intact ✓' : 'Chain Tampered!'}
          </div>
        )}
      </div>

      {loading && <div style={{ textAlign: 'center', color: '#8b949e', padding: '60px' }}>Loading chain...</div>}

      {!loading && chain.length === 0 && (
        <div className="empty-state card">
          <div className="empty-icon">⛓️</div>
          <h3 style={{ fontWeight: '700', color: '#e6edf3', marginBottom: '6px' }}>No blocks yet</h3>
          <p>Add organic certified products to generate blockchain blocks.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {chain.map((block, i) => (
          <motion.div key={block.index} className="card" style={{ padding: '20px' }}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(63,185,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#3fb950', fontSize: '14px' }}>
                  #{block.index}
                </div>
                <div>
                  <div style={{ fontWeight: '700', color: '#e6edf3', fontSize: '14px' }}>Block {block.index}</div>
                  <div style={{ fontSize: '12px', color: '#484f58' }}>{new Date(block.timestamp).toLocaleString()}</div>
                </div>
              </div>
              {block.productId && <span className="badge badge-green"><Shield size={11} /> Product #{block.productId}</span>}
            </div>
            {[
              { label: 'Data', value: block.data, color: '#e6edf3' },
              { label: 'Hash', value: block.hash, color: '#3fb950' },
              { label: 'Prev Hash', value: block.previousHash, color: '#8b949e' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', gap: '12px', padding: '8px 12px', background: '#21262d', borderRadius: '8px', border: '1px solid #30363d', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#484f58', minWidth: '70px' }}>{row.label}</span>
                <span style={{ fontSize: '11px', fontFamily: 'monospace', color: row.color, wordBreak: 'break-all' }}>{row.value}</span>
              </div>
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
