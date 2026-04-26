import React, { useState, useEffect } from 'react';
import { getRequests, approveRequest, dispatchRequest, getInventory } from '../api';

const PRIORITY_COLOR = { Critical: '#ff3b3b', High: '#ffaa00', Medium: '#00c8ff', Low: '#6b9ab8' };
const STATUS_COLOR = {
  Pending: '#ffaa00', Approved: '#00c8ff', Partial: '#ff9900',
  Rejected: '#ff3b3b', 'In Transit': '#a78bfa', Delivered: '#00ff88'
};

export default function ReliefPage() {
  const [requests, setRequests]   = useState([]);
  const [inventory, setInventory] = useState([]);
  const [tab, setTab]             = useState('requests');
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [acting, setActing]       = useState(null);

  const load = () => {
    setLoading(true);
    Promise.allSettled([getRequests(), getInventory()])
      .then(([r, inv]) => {
        if (r.status === 'fulfilled') setRequests(r.value.data.data);
        if (inv.status === 'fulfilled') setInventory(inv.value.data.data);
        setLoading(false);
      });
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    setActing(id);
    try { await approveRequest(id); load(); }
    finally { setActing(null); }
  };

  const handleDispatch = async (id) => {
    setActing(id);
    try { await dispatchRequest(id, {}); load(); }
    finally { setActing(null); }
  };

  const filtered = filter === 'all' ? requests
    : requests.filter(r => r.status === filter || r.priority === filter);

  return (
    <div style={{ height: '100vh', overflow: 'auto' }}>
      <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(0,200,255,0.08)' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(0,200,255,0.4)', letterSpacing: 2, marginBottom: 4 }}>
          // RELIEF OPERATIONS MODULE
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <h1 style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, fontWeight: 700, color: '#e8f4ff', letterSpacing: 3 }}>
            LOGISTICS COMMAND
          </h1>
          {/* Tab switch */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ key: 'requests', label: 'REQUESTS' }, { key: 'inventory', label: 'INVENTORY' }].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding: '8px 18px',
                background: tab === t.key ? 'rgba(0,200,255,0.1)' : 'transparent',
                border: `1px solid ${tab === t.key ? 'rgba(0,200,255,0.4)' : 'rgba(0,200,255,0.1)'}`,
                borderRadius: 2, color: tab === t.key ? '#00c8ff' : 'rgba(107,154,184,0.4)',
                fontFamily: "'Orbitron', monospace", fontSize: 10, letterSpacing: 2, cursor: 'pointer'
              }}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 32px 32px' }}>
        {tab === 'requests' && (
          <>
            {/* Status filter chips */}
            <div style={{ display: 'flex', gap: 8, padding: '16px 0', flexWrap: 'wrap' }}>
              {['all', 'Pending', 'Approved', 'In Transit', 'Delivered', 'Critical', 'High'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding: '5px 12px',
                  background: filter === f ? 'rgba(0,200,255,0.1)' : 'transparent',
                  border: `1px solid ${filter === f ? 'rgba(0,200,255,0.3)' : 'rgba(0,200,255,0.08)'}`,
                  borderRadius: 2, color: filter === f ? '#00c8ff' : 'rgba(107,154,184,0.4)',
                  fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: 1, cursor: 'pointer'
                }}>{f.toUpperCase()}</button>
              ))}
            </div>

            {/* Request cards */}
            <div style={{ display: 'grid', gap: 12 }}>
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'rgba(107,154,184,0.3)' }}>
                  LOADING REQUESTS...
                </div>
              ) : filtered.map((req, i) => (
                <div key={req._id} style={{
                  background: '#061524', border: '1px solid rgba(0,200,255,0.07)',
                  borderLeft: `3px solid ${PRIORITY_COLOR[req.priority] || '#6b9ab8'}`,
                  borderRadius: 2, padding: '16px 20px',
                  animation: `fade-up 0.3s ease ${i * 0.04}s both`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{
                          fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: 2,
                          padding: '2px 8px', borderRadius: 2,
                          background: (PRIORITY_COLOR[req.priority] || '#6b9ab8') + '22',
                          border: `1px solid ${(PRIORITY_COLOR[req.priority] || '#6b9ab8')}44`,
                          color: PRIORITY_COLOR[req.priority] || '#6b9ab8'
                        }}>{req.priority}</span>
                        <span style={{
                          fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: 1,
                          padding: '2px 8px', borderRadius: 2,
                          background: (STATUS_COLOR[req.status] || '#6b9ab8') + '22',
                          border: `1px solid ${(STATUS_COLOR[req.status] || '#6b9ab8')}33`,
                          color: STATUS_COLOR[req.status] || '#6b9ab8'
                        }}>{req.status}</span>
                      </div>
                      <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 14, color: '#e8f4ff', fontWeight: 600 }}>
                        {req.shelter}
                      </div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(107,154,184,0.4)', marginTop: 2 }}>
                        by {req.requestedBy?.name || 'Field Team'} · {new Date(req.createdAt).toLocaleString()}
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      {req.status === 'Pending' && (
                        <button onClick={() => handleApprove(req._id)} disabled={acting === req._id} style={{
                          padding: '6px 14px', background: 'rgba(0,200,255,0.08)',
                          border: '1px solid rgba(0,200,255,0.25)', borderRadius: 2,
                          color: '#00c8ff', fontFamily: "'Orbitron', monospace", fontSize: 9,
                          letterSpacing: 2, cursor: 'pointer', transition: 'all 0.2s'
                        }}>
                          {acting === req._id ? '...' : '[ APPROVE ]'}
                        </button>
                      )}
                      {(req.status === 'Approved' || req.status === 'Partial') && (
                        <button onClick={() => handleDispatch(req._id)} disabled={acting === req._id} style={{
                          padding: '6px 14px', background: 'rgba(167,139,250,0.08)',
                          border: '1px solid rgba(167,139,250,0.25)', borderRadius: 2,
                          color: '#a78bfa', fontFamily: "'Orbitron', monospace", fontSize: 9,
                          letterSpacing: 2, cursor: 'pointer', transition: 'all 0.2s'
                        }}>
                          {acting === req._id ? '...' : '[ DISPATCH ]'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Items grid */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {req.items?.map((item, j) => (
                      <div key={j} style={{
                        padding: '5px 10px',
                        background: 'rgba(0,200,255,0.04)',
                        border: '1px solid rgba(0,200,255,0.09)',
                        borderRadius: 2
                      }}>
                        <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: '#e8f4ff' }}>
                          {item.name}
                        </span>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(107,154,184,0.5)', marginLeft: 6 }}>
                          {item.quantityApproved > 0
                            ? `${item.quantityApproved}/${item.quantityRequested}`
                            : `×${item.quantityRequested}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {!loading && filtered.length === 0 && (
                <div style={{ padding: 60, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(107,154,184,0.3)' }}>
                  NO REQUESTS FOUND
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'inventory' && (
          <div style={{ paddingTop: 20 }}>
            {inventory.map((shelter, i) => (
              <div key={shelter._id} style={{
                background: '#061524', border: '1px solid rgba(0,200,255,0.07)',
                borderRadius: 2, marginBottom: 16, overflow: 'hidden',
                animation: `fade-up 0.3s ease ${i * 0.08}s both`
              }}>
                <div style={{
                  padding: '14px 20px', borderBottom: '1px solid rgba(0,200,255,0.07)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: '#e8f4ff', letterSpacing: 2 }}>
                    {shelter.shelter}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(107,154,184,0.4)' }}>
                    {shelter.location?.address}
                  </div>
                </div>
                <div style={{ padding: '12px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                  {shelter.items?.map((item, j) => (
                    <div key={j} style={{
                      padding: '10px 12px',
                      background: item.isLowStock ? 'rgba(255,59,59,0.06)' : 'rgba(0,200,255,0.03)',
                      border: `1px solid ${item.isLowStock ? 'rgba(255,59,59,0.2)' : 'rgba(0,200,255,0.08)'}`,
                      borderRadius: 2
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                        <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: '#e8f4ff', fontWeight: 500 }}>
                          {item.name}
                        </span>
                        {item.isLowStock && (
                          <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 8, color: '#ff3b3b', letterSpacing: 1 }}>
                            LOW
                          </span>
                        )}
                      </div>
                      <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 16, color: item.isLowStock ? '#ff3b3b' : '#00c8ff', fontWeight: 700 }}>
                        {item.quantity}
                        <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 11, color: 'rgba(107,154,184,0.4)', fontWeight: 400, marginLeft: 4 }}>
                          {item.unit}
                        </span>
                      </div>
                      <div style={{ height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                        <div style={{
                          width: `${Math.min(100, (item.quantity / (item.lowStockThreshold * 5)) * 100)}%`,
                          height: '100%', background: item.isLowStock ? '#ff3b3b' : '#00c8ff',
                          borderRadius: 2, transition: 'width 0.8s ease'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {inventory.length === 0 && (
              <div style={{ padding: 60, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(107,154,184,0.3)' }}>
                NO INVENTORY DATA — ADD SHELTERS TO MONGODB
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
