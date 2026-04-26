import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { getMapData, getRiskZones, getPriorityList } from '../api';
import 'leaflet/dist/leaflet.css';

const COLOR_MAP = { red: '#ff3b3b', yellow: '#ffaa00', green: '#00ff88' };

function MapController({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 13, { duration: 1.5 }); }, [center, map]);
  return null;
}

export default function GISPage() {
  const [markers, setMarkers]     = useState([]);
  const [zones, setZones]         = useState({});
  const [priority, setPriority]   = useState([]);
  const [filter, setFilter]       = useState('all');
  const [selected, setSelected]   = useState(null);
  const [flyTo, setFlyTo]         = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.allSettled([getMapData(), getRiskZones(), getPriorityList()])
      .then(([m, z, p]) => {
        if (m.status === 'fulfilled') setMarkers(m.value.data.data);
        if (z.status === 'fulfilled') setZones(z.value.data.data);
        if (p.status === 'fulfilled') setPriority(p.value.data.data);
        setLoading(false);
      });
  }, []);

  const filtered = filter === 'all' ? markers : markers.filter(m => m.color === filter);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Left panel — priority list */}
      <div style={{
        width: 300, background: '#040f1c',
        borderRight: '1px solid rgba(0,200,255,0.08)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(0,200,255,0.08)' }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
            color: 'rgba(0,200,255,0.4)', letterSpacing: 2, marginBottom: 4
          }}>// GEO INTELLIGENCE</div>
          <div style={{
            fontFamily: "'Orbitron', monospace", fontSize: 14, fontWeight: 700,
            color: '#e8f4ff', letterSpacing: 2
          }}>PRIORITY LIST</div>
        </div>

        {/* Zone summary */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(0,200,255,0.05)' }}>
          {[
            { key: 'red',    label: 'HIGH',   color: '#ff3b3b' },
            { key: 'yellow', label: 'MEDIUM', color: '#ffaa00' },
            { key: 'green',  label: 'LOW',    color: '#00ff88' },
          ].map(z => (
            <div key={z.key} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '4px 0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: z.color, boxShadow: `0 0 4px ${z.color}` }} />
                <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: 'rgba(107,154,184,0.7)' }}>{z.label} RISK</span>
              </div>
              <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: z.color }}>
                {zones[z.key]?.count ?? 0}
              </span>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(0,200,255,0.05)', display: 'flex', gap: 6 }}>
          {['all', 'red', 'yellow', 'green'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              flex: 1, padding: '5px 4px',
              background: filter === f ? 'rgba(0,200,255,0.1)' : 'transparent',
              border: `1px solid ${filter === f ? 'rgba(0,200,255,0.3)' : 'rgba(0,200,255,0.1)'}`,
              borderRadius: 2, color: filter === f ? '#00c8ff' : 'rgba(107,154,184,0.4)',
              fontFamily: "'Orbitron', monospace", fontSize: 8, letterSpacing: 1, cursor: 'pointer'
            }}>{f.toUpperCase()}</button>
          ))}
        </div>

        {/* Priority rows */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(107,154,184,0.3)' }}>
              LOADING FEED...
            </div>
          ) : priority.filter(p => filter === 'all' || p.color === filter).map((item, i) => (
            <div
              key={item.id}
              onClick={() => { setSelected(item); setFlyTo([item.location.lat, item.location.lng]); }}
              style={{
                padding: '10px 16px', cursor: 'pointer',
                borderBottom: '1px solid rgba(0,200,255,0.04)',
                background: selected?.id === item.id ? 'rgba(0,200,255,0.06)' : 'transparent',
                transition: 'background 0.2s', animation: `fade-up 0.3s ease ${i * 0.03}s both`
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,200,255,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = selected?.id === item.id ? 'rgba(0,200,255,0.06)' : 'transparent'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                <span style={{
                  fontFamily: "'Orbitron', monospace", fontSize: 9,
                  color: 'rgba(107,154,184,0.4)', letterSpacing: 1
                }}>#{String(item.rank).padStart(3, '0')}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: COLOR_MAP[item.color], boxShadow: `0 0 6px ${COLOR_MAP[item.color]}` }} />
                  <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 11, color: COLOR_MAP[item.color], fontWeight: 700 }}>
                    {item.severity}
                  </span>
                </div>
              </div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: '#e8f4ff' }}>
                {item.location?.lat?.toFixed(4)}, {item.location?.lng?.toFixed(4)}
              </div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 11, color: 'rgba(107,154,184,0.5)', marginTop: 2 }}>
                {item.category} · {item.status}
              </div>
            </div>
          ))}
          {!loading && priority.length === 0 && (
            <div style={{ padding: 30, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(107,154,184,0.3)' }}>
              NO REPORTS — AWAITING DATA
            </div>
          )}
        </div>
      </div>

      {/* MAP */}
      <div style={{ flex: 1, position: 'relative' }}>
        {/* Map overlay UI */}
        <div style={{
          position: 'absolute', top: 16, right: 16, zIndex: 1000,
          background: 'rgba(4,15,28,0.9)', border: '1px solid rgba(0,200,255,0.15)',
          borderRadius: 2, padding: '10px 16px', backdropFilter: 'blur(10px)'
        }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(0,200,255,0.5)', letterSpacing: 2, marginBottom: 6 }}>
            // LIVE FEED
          </div>
          <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, color: '#00c8ff', fontWeight: 700 }}>
            {filtered.length}
          </div>
          <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 11, color: 'rgba(107,154,184,0.5)' }}>
            ACTIVE MARKERS
          </div>
        </div>

        {/* Corner bracket decoration */}
        <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 1000, width: 24, height: 24, borderTop: '1px solid rgba(0,200,255,0.4)', borderLeft: '1px solid rgba(0,200,255,0.4)' }} />
        <div style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 1000, width: 24, height: 24, borderBottom: '1px solid rgba(0,200,255,0.4)', borderRight: '1px solid rgba(0,200,255,0.4)' }} />

        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={5}
          style={{ width: '100%', height: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution=""
          />
          {flyTo && <MapController center={flyTo} />}
          {filtered.map(m => (
            <CircleMarker
              key={m.id}
              center={[m.lat, m.lng]}
              radius={m.severity >= 70 ? 10 : m.severity >= 40 ? 7 : 5}
              pathOptions={{
                color: COLOR_MAP[m.color],
                fillColor: COLOR_MAP[m.color],
                fillOpacity: 0.7,
                weight: 2
              }}
            >
              <Popup>
                <div style={{
                  background: '#061524', border: '1px solid rgba(0,200,255,0.2)',
                  borderRadius: 2, padding: 12, minWidth: 180,
                  fontFamily: "'Rajdhani', sans-serif"
                }}>
                  <div style={{ fontFamily: "'Orbitron', monospace", fontSize: 10, color: '#00c8ff', letterSpacing: 2, marginBottom: 8 }}>
                    DAMAGE REPORT
                  </div>
                  <div style={{ color: COLOR_MAP[m.color], fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                    {m.category}
                  </div>
                  <div style={{ color: 'rgba(232,244,255,0.7)', fontSize: 13 }}>
                    Severity: <strong style={{ color: COLOR_MAP[m.color] }}>{m.severity}/100</strong>
                  </div>
                  <div style={{ color: 'rgba(107,154,184,0.6)', fontSize: 12, marginTop: 4 }}>
                    {m.lat?.toFixed(5)}, {m.lng?.toFixed(5)}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
