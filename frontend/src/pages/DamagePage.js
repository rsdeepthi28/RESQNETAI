import React, { useState, useEffect } from 'react';
import { getDamageReports, validateReport } from '../api';

const SEVERITY_COLOR = s => s >= 70 ? '#ff3b3b' : s >= 40 ? '#ffaa00' : '#00ff88';
const STATUS_COLOR = s => ({
  'Pending AI': '#ffaa00', 'Pending Validation': '#00c8ff',
  'Validated': '#00ff88', 'Rejected': '#ff3b3b'
}[s] || '#6b9ab8');

export default function DamagePage() {
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]     = useState('all');
  const [validating, setValidating] = useState(false);

  const load = () => {
    setLoading(true);
    getDamageReports()
      .then(r => setReports(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleValidate = async (status) => {
    if (!selected) return;
    setValidating(true);
    try {
      await validateReport(selected._id, { status });
      load();
      setSelected(null);
    } finally {
      setValidating(false);
    }
  };

  const filtered = filter === 'all' ? reports
    : reports.filter(r => filter === 'severe' ? (r.aiResult?.severityScore >= 70)
      : filter === 'pending' ? r.status === 'Pending Validation'
      : r.status === 'Validated');

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Report list */}
      <div style={{
        width: selected ? '45%' : '100%', transition: 'width 0.3s ease',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        <div style={{ padding: '24px 28px', borderBottom: '1px solid rgba(0,200,255,0.08)' }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(0,200,255,0.4)', letterSpacing: 2, marginBottom: 4 }}>
            // AI ASSESSMENT MODULE
          </div>
          <h1 style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, fontWeight: 700, color: '#e8f4ff', letterSpacing: 3 }}>
            DAMAGE REPORTS
          </h1>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            {[
              { key: 'all', label: 'ALL' },
              { key: 'pending', label: 'PENDING' },
              { key: 'severe', label: 'CRITICAL' },
              { key: 'validated', label: 'VALIDATED' },
            ].map(f => (
              <button key={f.key} onClick={() => setFilter(f.key)} style={{
                padding: '6px 14px',
                background: filter === f.key ? 'rgba(0,200,255,0.12)' : 'transparent',
                border: `1px solid ${filter === f.key ? 'rgba(0,200,255,0.4)' : 'rgba(0,200,255,0.1)'}`,
                borderRadius: 2, color: filter === f.key ? '#00c8ff' : 'rgba(107,154,184,0.5)',
                fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: 2, cursor: 'pointer',
                transition: 'all 0.2s'
              }}>{f.label}</button>
            ))}
            <span style={{
              marginLeft: 'auto', fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11, color: 'rgba(107,154,184,0.4)', alignSelf: 'center'
            }}>{filtered.length} RECORDS</span>
          </div>
        </div>

        {/* Table header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '60px 1fr 120px 90px 90px 90px',
          padding: '8px 28px', borderBottom: '1px solid rgba(0,200,255,0.06)'
        }}>
          {['RANK', 'LOCATION', 'CATEGORY', 'SCORE', 'STATUS', 'DATE'].map(h => (
            <div key={h} style={{ fontFamily: "'Orbitron', monospace", fontSize: 9, color: 'rgba(107,154,184,0.35)', letterSpacing: 1 }}>{h}</div>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'rgba(107,154,184,0.3)' }}>
              FETCHING REPORTS...
            </div>
          ) : filtered.map((r, i) => {
            const sc = r.aiResult?.severityScore;
            const col = SEVERITY_COLOR(sc ?? 0);
            const isActive = selected?._id === r._id;
            return (
              <div key={r._id} onClick={() => setSelected(isActive ? null : r)}
                style={{
                  display: 'grid', gridTemplateColumns: '60px 1fr 120px 90px 90px 90px',
                  padding: '12px 28px', cursor: 'pointer',
                  background: isActive ? 'rgba(0,200,255,0.06)' : 'transparent',
                  borderBottom: '1px solid rgba(0,200,255,0.04)',
                  borderLeft: isActive ? '2px solid #00c8ff' : '2px solid transparent',
                  transition: 'all 0.15s', animation: `fade-up 0.3s ease ${i * 0.03}s both`
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(0,200,255,0.03)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, color: 'rgba(107,154,184,0.3)' }}>
                  #{String(i + 1).padStart(3, '0')}
                </div>
                <div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#e8f4ff' }}>
                    {r.coordinates?.lat?.toFixed(4)}, {r.coordinates?.lng?.toFixed(4)}
                  </div>
                  {r.comment && <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 11, color: 'rgba(107,154,184,0.5)', marginTop: 2 }}>
                    {r.comment.substring(0, 30)}...
                  </div>}
                </div>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: col, fontWeight: 600 }}>
                  {r.aiResult?.damageCategory || '—'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 28, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${sc ?? 0}%`, height: '100%', background: col, borderRadius: 2 }} />
                  </div>
                  <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, color: col }}>{sc ?? '—'}</span>
                </div>
                <div style={{
                  fontFamily: "'Rajdhani', sans-serif", fontSize: 11, letterSpacing: 1,
                  color: STATUS_COLOR(r.status), textTransform: 'uppercase'
                }}>{r.status}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(107,154,184,0.4)' }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
          {!loading && filtered.length === 0 && (
            <div style={{ padding: 60, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(107,154,184,0.3)' }}>
              NO REPORTS MATCH FILTER
            </div>
          )}
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div style={{
          width: '55%', borderLeft: '1px solid rgba(0,200,255,0.1)',
          background: '#040f1c', overflow: 'auto', animation: 'slide-in-left 0.3s ease'
        }}>
          <div style={{ padding: '24px 28px', borderBottom: '1px solid rgba(0,200,255,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 14, fontWeight: 700, color: '#e8f4ff', letterSpacing: 2 }}>
                REPORT DETAIL
              </div>
              <button onClick={() => setSelected(null)} style={{
                background: 'transparent', border: '1px solid rgba(0,200,255,0.15)',
                borderRadius: 2, padding: '4px 10px', color: 'rgba(107,154,184,0.5)',
                fontFamily: "'Orbitron', monospace", fontSize: 9, cursor: 'pointer', letterSpacing: 2
              }}>CLOSE ✕</button>
            </div>
          </div>

          <div style={{ padding: '24px 28px' }}>
            {/* Severity gauge */}
            <div style={{
              background: '#061524', border: '1px solid rgba(0,200,255,0.08)',
              borderRadius: 2, padding: 20, marginBottom: 20, textAlign: 'center'
            }}>
              {(() => {
                const sc = selected.aiResult?.severityScore ?? 0;
                const col = SEVERITY_COLOR(sc);
                const r = 50, circumference = 2 * Math.PI * r;
                const offset = circumference - (sc / 100) * circumference;
                return (
                  <>
                    <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                      <circle cx="70" cy="70" r={r} fill="none" stroke={col} strokeWidth="8"
                        strokeDasharray={circumference} strokeDashoffset={offset}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1s ease', filter: `drop-shadow(0 0 6px ${col})` }}
                      />
                    </svg>
                    <div style={{ marginTop: -80, marginBottom: 24 }}>
                      <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 36, fontWeight: 900, color: col }}>{sc}</div>
                      <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: 'rgba(107,154,184,0.5)', letterSpacing: 2 }}>
                        SEVERITY SCORE
                      </div>
                    </div>
                    <div style={{
                      display: 'inline-block', padding: '4px 16px',
                      background: col + '22', border: `1px solid ${col}44`,
                      borderRadius: 2, fontFamily: "'Orbitron', monospace",
                      fontSize: 11, color: col, letterSpacing: 2
                    }}>{selected.aiResult?.damageCategory || 'UNKNOWN'}</div>
                  </>
                );
              })()}
            </div>

            {/* Info grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'COORDINATES', value: `${selected.coordinates?.lat?.toFixed(5)}, ${selected.coordinates?.lng?.toFixed(5)}` },
                { label: 'CONFIDENCE', value: `${((selected.aiResult?.confidence ?? 0) * 100).toFixed(1)}%` },
                { label: 'STATUS', value: selected.status },
                { label: 'REPORTED', value: new Date(selected.createdAt).toLocaleString() },
              ].map(item => (
                <div key={item.label} style={{
                  background: '#061524', border: '1px solid rgba(0,200,255,0.07)',
                  borderRadius: 2, padding: '12px 14px'
                }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(107,154,184,0.4)', letterSpacing: 2, marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 13, color: '#e8f4ff', fontWeight: 500 }}>{item.value}</div>
                </div>
              ))}
            </div>

            {selected.comment && (
              <div style={{
                background: '#061524', border: '1px solid rgba(0,200,255,0.07)',
                borderRadius: 2, padding: '14px', marginBottom: 20
              }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(107,154,184,0.4)', letterSpacing: 2, marginBottom: 6 }}>
                  FIELD COMMENT
                </div>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 14, color: 'rgba(232,244,255,0.7)', lineHeight: 1.6 }}>
                  {selected.comment}
                </div>
              </div>
            )}

            {/* Heatmap */}
            {selected.aiResult?.heatmapUrl && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(107,154,184,0.4)', letterSpacing: 2, marginBottom: 8 }}>
                  // GRAD-CAM HEATMAP
                </div>
                <img
                  src={`http://localhost:5000${selected.aiResult.heatmapUrl}`}
                  alt="Grad-CAM"
                  style={{ width: '100%', borderRadius: 2, border: '1px solid rgba(0,200,255,0.1)' }}
                />
              </div>
            )}

            {/* Action buttons */}
            {selected.status === 'Pending Validation' && (
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => handleValidate('Validated')} disabled={validating} style={{
                  flex: 1, padding: '12px', background: 'rgba(0,255,136,0.08)',
                  border: '1px solid rgba(0,255,136,0.3)', borderRadius: 2,
                  color: '#00ff88', fontFamily: "'Orbitron', monospace", fontSize: 10,
                  letterSpacing: 2, cursor: 'pointer', transition: 'all 0.2s'
                }}>
                  {validating ? '...' : '[ VALIDATE ]'}
                </button>
                <button onClick={() => handleValidate('Rejected')} disabled={validating} style={{
                  flex: 1, padding: '12px', background: 'rgba(255,59,59,0.08)',
                  border: '1px solid rgba(255,59,59,0.3)', borderRadius: 2,
                  color: '#ff3b3b', fontFamily: "'Orbitron', monospace", fontSize: 10,
                  letterSpacing: 2, cursor: 'pointer', transition: 'all 0.2s'
                }}>
                  {validating ? '...' : '[ REJECT ]'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
