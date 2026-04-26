import React, { useState, useEffect } from 'react';
import { getDamageReports, getRiskZones, getRequests, getInventory } from '../api';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ label, value, unit, color, icon, delay, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: '#061524', border: `1px solid ${color}22`,
      borderRadius: 2, padding: '20px 24px', cursor: onClick ? 'pointer' : 'default',
      animation: `fade-up 0.5s ease ${delay}s both`,
      transition: 'all 0.2s', position: 'relative', overflow: 'hidden'
    }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = color + '44'; e.currentTarget.style.background = '#081a2e'; }}}
    onMouseLeave={e => { e.currentTarget.style.borderColor = color + '22'; e.currentTarget.style.background = '#061524'; }}
  >
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 2,
      background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      opacity: 0.6
    }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
          color: 'rgba(107,154,184,0.6)', letterSpacing: 2, marginBottom: 10
        }}>{label}</div>
        <div style={{
          fontFamily: "'Orbitron', monospace", fontSize: 32, fontWeight: 700,
          color, lineHeight: 1, animation: 'number-tick 0.5s ease both'
        }}>{value}</div>
        {unit && <div style={{
          fontFamily: "'Rajdhani', sans-serif", fontSize: 12,
          color: 'rgba(107,154,184,0.5)', marginTop: 4
        }}>{unit}</div>}
      </div>
      <div style={{ fontSize: 28, opacity: 0.6 }}>{icon}</div>
    </div>
  </div>
);

const ActivityRow = ({ item, index }) => {
  const severityColor = item.aiResult?.severityScore >= 70 ? '#ff3b3b'
    : item.aiResult?.severityScore >= 40 ? '#ffaa00' : '#00ff88';
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 120px 100px 90px',
      padding: '10px 16px', borderBottom: '1px solid rgba(0,200,255,0.05)',
      animation: `fade-up 0.3s ease ${index * 0.05}s both`,
      transition: 'background 0.2s'
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,200,255,0.03)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 13, color: '#e8f4ff' }}>
        {item.coordinates?.lat?.toFixed(4)}, {item.coordinates?.lng?.toFixed(4)}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: severityColor }}>
        {item.aiResult?.damageCategory || '—'}
      </div>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
        color: severityColor
      }}>
        {item.aiResult?.severityScore ?? '—'}/100
      </div>
      <div style={{
        fontFamily: "'Rajdhani', sans-serif", fontSize: 11,
        color: item.status === 'Validated' ? '#00ff88' : 'rgba(107,154,184,0.6)',
        textTransform: 'uppercase', letterSpacing: 1
      }}>{item.status}</div>
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats]       = useState({ reports: 0, severe: 0, requests: 0, lowStock: 0 });
  const [zones, setZones]       = useState({ red: { count: 0 }, yellow: { count: 0 }, green: { count: 0 } });
  const [recent, setRecent]     = useState([]);
  const [time, setTime]         = useState(new Date());
  const navigate                = useNavigate();

  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    Promise.allSettled([
      getDamageReports(),
      getRiskZones(),
      getRequests(),
      getInventory()
    ]).then(([reports, zones, requests, inv]) => {
      if (reports.status === 'fulfilled') {
        const data = reports.value.data.data;
        setRecent(data.slice(0, 8));
        setStats(s => ({
          ...s,
          reports: data.length,
          severe: data.filter(r => r.aiResult?.severityScore >= 70).length
        }));
      }
      if (zones.status === 'fulfilled') setZones(zones.value.data.data);
      if (requests.status === 'fulfilled') {
        setStats(s => ({ ...s, requests: requests.value.data.count }));
      }
      if (inv.status === 'fulfilled') {
        const lowCount = inv.value.data.data
          .flatMap(s => s.items)
          .filter(i => i.isLowStock).length;
        setStats(s => ({ ...s, lowStock: lowCount }));
      }
    });
  }, []);

  return (
    <div style={{ padding: '28px 32px' }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        marginBottom: 32
      }}>
        <div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
            color: 'rgba(0,200,255,0.4)', letterSpacing: 2, marginBottom: 6
          }}>// COMMAND CENTER</div>
          <h1 style={{
            fontFamily: "'Orbitron', monospace", fontSize: 22, fontWeight: 900,
            color: '#e8f4ff', letterSpacing: 3
          }}>SITUATION OVERVIEW</h1>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 18,
            color: '#00c8ff', fontWeight: 300, letterSpacing: 2
          }}>
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </div>
          <div style={{
            fontFamily: "'Rajdhani', sans-serif", fontSize: 12,
            color: 'rgba(107,154,184,0.5)', marginTop: 2
          }}>
            {time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="TOTAL REPORTS" value={stats.reports} unit="buildings assessed" color="#00c8ff" icon="📡" delay={0} onClick={() => navigate('/damage')} />
        <StatCard label="CRITICAL ZONES" value={stats.severe} unit="severity ≥ 70" color="#ff3b3b" icon="⚠" delay={0.1} onClick={() => navigate('/gis')} />
        <StatCard label="RELIEF REQUESTS" value={stats.requests} unit="active requests" color="#ffaa00" icon="📦" delay={0.2} onClick={() => navigate('/relief')} />
        <StatCard label="LOW STOCK ALERTS" value={stats.lowStock} unit="items below threshold" color="#00ff88" icon="🏥" delay={0.3} />
      </div>

      {/* Risk zone bar */}
      <div style={{
        background: '#061524', border: '1px solid rgba(0,200,255,0.08)',
        borderRadius: 2, padding: '20px 24px', marginBottom: 24
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
          color: 'rgba(107,154,184,0.5)', letterSpacing: 2, marginBottom: 16
        }}>// RISK ZONE DISTRIBUTION</div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          {[
            { label: 'HIGH RISK', count: zones.red?.count, color: '#ff3b3b' },
            { label: 'MEDIUM RISK', count: zones.yellow?.count, color: '#ffaa00' },
            { label: 'LOW RISK', count: zones.green?.count, color: '#00ff88' },
          ].map(z => {
            const total = (zones.red?.count || 0) + (zones.yellow?.count || 0) + (zones.green?.count || 0) || 1;
            const pct = Math.round((z.count / total) * 100) || 0;
            return (
              <div key={z.label} style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: z.color, letterSpacing: 1 }}>{z.label}</span>
                  <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: z.color }}>{z.count}</span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: z.color, borderRadius: 2, transition: 'width 1s ease', boxShadow: `0 0 8px ${z.color}` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent reports table */}
      <div style={{
        background: '#061524', border: '1px solid rgba(0,200,255,0.08)', borderRadius: 2
      }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid rgba(0,200,255,0.08)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
            color: 'rgba(107,154,184,0.5)', letterSpacing: 2
          }}>// RECENT DAMAGE REPORTS</span>
          <button onClick={() => navigate('/damage')} style={{
            background: 'transparent', border: '1px solid rgba(0,200,255,0.2)',
            borderRadius: 2, padding: '4px 12px', color: '#00c8ff',
            fontFamily: "'Orbitron', monospace", fontSize: 9, letterSpacing: 2, cursor: 'pointer'
          }}>VIEW ALL →</button>
        </div>

        {/* Table header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 120px 100px 90px',
          padding: '8px 16px', borderBottom: '1px solid rgba(0,200,255,0.05)'
        }}>
          {['LOCATION', 'CATEGORY', 'SEVERITY', 'STATUS'].map(h => (
            <div key={h} style={{
              fontFamily: "'Orbitron', monospace", fontSize: 9,
              color: 'rgba(107,154,184,0.4)', letterSpacing: 2
            }}>{h}</div>
          ))}
        </div>

        {recent.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'rgba(107,154,184,0.3)' }}>
            NO DATA RECEIVED — AWAITING FIELD REPORTS
          </div>
        ) : (
          recent.map((item, i) => <ActivityRow key={item._id} item={item} index={i} />)
        )}
      </div>
    </div>
  );
}
