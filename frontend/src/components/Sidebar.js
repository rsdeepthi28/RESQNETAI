import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/dashboard',  icon: '⬡', label: 'OVERVIEW',   sub: 'Command Center' },
  { path: '/gis',        icon: '◎', label: 'GEO INTEL',  sub: 'Live Map Feed'  },
  { path: '/damage',     icon: '◈', label: 'AI ASSESS',  sub: 'Damage Reports' },
  { path: '/relief',     icon: '⊕', label: 'RELIEF OPS', sub: 'Logistics'      },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  return (
    <div style={{
      width: 220, minHeight: '100vh', background: '#040f1c',
      borderRight: '1px solid rgba(0,200,255,0.08)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', left: 0, top: 0, zIndex: 100
    }}>
      {/* Logo */}
      <div style={{
        padding: '28px 20px 24px',
        borderBottom: '1px solid rgba(0,200,255,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, border: '1px solid rgba(0,200,255,0.3)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, animation: 'spin-slow 20s linear infinite'
          }}>🛰</div>
          <div>
            <div style={{
              fontFamily: "'Orbitron', monospace", fontSize: 14, fontWeight: 900,
              color: '#00c8ff', letterSpacing: 2
            }}>RESQNET</div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 9,
              color: 'rgba(0,200,255,0.35)', letterSpacing: 1
            }}>AI // v1.0</div>
          </div>
        </div>

        {/* Live status */}
        <div style={{
          marginTop: 16, padding: '6px 10px',
          background: 'rgba(0,255,136,0.06)',
          border: '1px solid rgba(0,255,136,0.15)',
          borderRadius: 2, display: 'flex', alignItems: 'center', gap: 6
        }}>
          <div style={{ position: 'relative', width: 8, height: 8 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', background: '#00ff88'
            }} />
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              background: '#00ff88', animation: 'ping-ring 1.5s ease-out infinite'
            }} />
          </div>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
            color: '#00ff88', letterSpacing: 1
          }}>SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '16px 0' }}>
        {NAV.map(item => {
          const active = location.pathname === item.path;
          return (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                padding: '12px 20px', cursor: 'pointer',
                background: active ? 'rgba(0,200,255,0.08)' : 'transparent',
                borderLeft: active ? '2px solid #00c8ff' : '2px solid transparent',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12,
                position: 'relative'
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(0,200,255,0.04)'; e.currentTarget.style.borderLeftColor = 'rgba(0,200,255,0.3)'; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderLeftColor = 'transparent'; }}}
            >
              <span style={{
                fontSize: 18, color: active ? '#00c8ff' : 'rgba(0,200,255,0.3)',
                transition: 'color 0.2s'
              }}>{item.icon}</span>
              <div>
                <div style={{
                  fontFamily: "'Orbitron', monospace", fontSize: 10, fontWeight: 700,
                  letterSpacing: 2, color: active ? '#00c8ff' : 'rgba(107,154,184,0.7)',
                  transition: 'color 0.2s'
                }}>{item.label}</div>
                <div style={{
                  fontFamily: "'Rajdhani', sans-serif", fontSize: 11,
                  color: active ? 'rgba(0,200,255,0.5)' : 'rgba(107,154,184,0.35)',
                  marginTop: 1
                }}>{item.sub}</div>
              </div>
              {active && (
                <div style={{
                  position: 'absolute', right: 12, width: 4, height: 4,
                  borderRadius: '50%', background: '#00c8ff',
                  boxShadow: '0 0 8px #00c8ff'
                }} />
              )}
            </div>
          );
        })}
      </nav>

      {/* User info */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(0,200,255,0.08)'
      }}>
        <div style={{
          padding: '10px 12px',
          background: 'rgba(0,200,255,0.04)',
          border: '1px solid rgba(0,200,255,0.1)',
          borderRadius: 2, marginBottom: 10
        }}>
          <div style={{
            fontFamily: "'Rajdhani', sans-serif", fontSize: 13,
            fontWeight: 600, color: '#e8f4ff'
          }}>{user?.name || 'Authority'}</div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
            color: 'rgba(0,200,255,0.4)', marginTop: 2, letterSpacing: 1
          }}>{user?.role?.toUpperCase()}</div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%', padding: '8px',
            background: 'transparent',
            border: '1px solid rgba(255,59,59,0.2)',
            borderRadius: 2, color: 'rgba(255,59,59,0.5)',
            fontFamily: "'Orbitron', monospace", fontSize: 9,
            letterSpacing: 2, cursor: 'pointer', transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.target.style.background = 'rgba(255,59,59,0.08)'; e.target.style.color = '#ff3b3b'; }}
          onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'rgba(255,59,59,0.5)'; }}
        >[ DISCONNECT ]</button>
      </div>
    </div>
  );
}
