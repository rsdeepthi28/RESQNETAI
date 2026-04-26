import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';
import { useAuth } from '../context/AuthContext';

const glitchKeyframes = `
@keyframes glitch1 {
  0%,100%{clip-path:inset(0 0 98% 0);transform:translateX(-4px)}
  20%{clip-path:inset(30% 0 50% 0);transform:translateX(4px)}
  40%{clip-path:inset(70% 0 10% 0);transform:translateX(-2px)}
  60%{clip-path:inset(10% 0 80% 0);transform:translateX(3px)}
  80%{clip-path:inset(50% 0 30% 0);transform:translateX(-3px)}
}
@keyframes glitch2 {
  0%,100%{clip-path:inset(80% 0 5% 0);transform:translateX(4px)}
  20%{clip-path:inset(10% 0 70% 0);transform:translateX(-4px)}
  40%{clip-path:inset(50% 0 30% 0);transform:translateX(2px)}
  60%{clip-path:inset(20% 0 60% 0);transform:translateX(-3px)}
  80%{clip-path:inset(60% 0 20% 0);transform:translateX(4px)}
}
@keyframes rotate-ring {
  from{transform:rotate(0deg)} to{transform:rotate(360deg)}
}
@keyframes rotate-ring-rev {
  from{transform:rotate(360deg)} to{transform:rotate(0deg)}
}
@keyframes breathe {
  0%,100%{opacity:0.4;transform:scale(1)}
  50%{opacity:1;transform:scale(1.02)}
}
`;

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { loginUser }           = useAuth();
  const navigate                = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login({ email, password });
      loginUser(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{glitchKeyframes}</style>
      <div style={{
        minHeight: '100vh', background: '#020b14',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Animated grid background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          animation: 'breathe 4s ease-in-out infinite'
        }} />

        {/* Corner decorations */}
        {['top:20px;left:20px', 'top:20px;right:20px', 'bottom:20px;left:20px', 'bottom:20px;right:20px'].map((pos, i) => (
          <div key={i} style={{
            position: 'absolute', ...Object.fromEntries(pos.split(';').map(p => p.split(':'))),
            width: 40, height: 40,
            borderTop: i < 2 ? '1px solid rgba(0,200,255,0.3)' : 'none',
            borderBottom: i >= 2 ? '1px solid rgba(0,200,255,0.3)' : 'none',
            borderLeft: i % 2 === 0 ? '1px solid rgba(0,200,255,0.3)' : 'none',
            borderRight: i % 2 === 1 ? '1px solid rgba(0,200,255,0.3)' : 'none',
          }} />
        ))}

        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, padding: '0 24px' }}>
          {/* Logo ring */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 40, position: 'relative' }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: '1px solid rgba(0,200,255,0.2)',
                borderTopColor: '#00c8ff',
                animation: 'rotate-ring 3s linear infinite'
              }} />
              <div style={{
                position: 'absolute', inset: 8, borderRadius: '50%',
                border: '1px dashed rgba(0,200,255,0.15)',
                borderBottomColor: 'rgba(0,200,255,0.4)',
                animation: 'rotate-ring-rev 5s linear infinite'
              }} />
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: 32
              }}>🛰</div>
            </div>
          </div>

          {/* Title */}
          <div style={{ textAlign: 'center', marginBottom: 40, position: 'relative' }}>
            <h1 style={{
              fontFamily: "'Orbitron', monospace", fontSize: 28, fontWeight: 900,
              color: '#00c8ff', letterSpacing: 6, textTransform: 'uppercase',
              animation: 'flicker 8s infinite', position: 'relative'
            }}>
              RESQNET
              <span style={{
                position: 'absolute', inset: 0,
                fontFamily: "'Orbitron', monospace", fontSize: 28, fontWeight: 900,
                color: '#ff3b3b', letterSpacing: 6,
                animation: 'glitch1 4s infinite', opacity: 0.6
              }}>RESQNET</span>
              <span style={{
                position: 'absolute', inset: 0,
                fontFamily: "'Orbitron', monospace", fontSize: 28, fontWeight: 900,
                color: '#00ff88', letterSpacing: 6,
                animation: 'glitch2 4s infinite 0.1s', opacity: 0.4
              }}>RESQNET</span>
            </h1>
            <p style={{ fontFamily: "'Rajdhani', sans-serif", color: 'rgba(0,200,255,0.5)', fontSize: 13, letterSpacing: 4, marginTop: 6 }}>
              DISASTER INTELLIGENCE PLATFORM
            </p>
          </div>

          {/* Login form */}
          <div style={{
            background: 'rgba(6,21,36,0.9)',
            border: '1px solid rgba(0,200,255,0.15)',
            borderRadius: 2,
            padding: '32px 32px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 60px rgba(0,200,255,0.05), inset 0 0 60px rgba(0,200,255,0.02)'
          }}>
            <p style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
              color: 'rgba(0,200,255,0.4)', letterSpacing: 2, marginBottom: 24
            }}>// AUTHORITY ACCESS TERMINAL</p>

            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: 'block', fontFamily: "'Rajdhani', sans-serif",
                  fontSize: 12, letterSpacing: 3, color: 'rgba(0,200,255,0.5)',
                  marginBottom: 8, textTransform: 'uppercase'
                }}>Email</label>
                <input
                  type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="authority@resqnet.gov"
                  required
                  style={{
                    width: '100%', background: 'rgba(0,200,255,0.04)',
                    border: '1px solid rgba(0,200,255,0.15)',
                    borderRadius: 2, padding: '12px 16px',
                    color: '#e8f4ff', fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13, outline: 'none', transition: 'all 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,200,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(0,200,255,0.15)'}
                />
              </div>

              <div style={{ marginBottom: 28 }}>
                <label style={{
                  display: 'block', fontFamily: "'Rajdhani', sans-serif",
                  fontSize: 12, letterSpacing: 3, color: 'rgba(0,200,255,0.5)',
                  marginBottom: 8, textTransform: 'uppercase'
                }}>Password</label>
                <input
                  type="password" value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    width: '100%', background: 'rgba(0,200,255,0.04)',
                    border: '1px solid rgba(0,200,255,0.15)',
                    borderRadius: 2, padding: '12px 16px',
                    color: '#e8f4ff', fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13, outline: 'none', transition: 'all 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,200,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(0,200,255,0.15)'}
                />
              </div>

              {error && (
                <div style={{
                  background: 'rgba(255,59,59,0.1)', border: '1px solid rgba(255,59,59,0.3)',
                  borderRadius: 2, padding: '10px 14px', marginBottom: 20,
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#ff3b3b'
                }}>⚠ {error}</div>
              )}

              <button type="submit" disabled={loading} style={{
                width: '100%', padding: '14px',
                background: loading ? 'rgba(0,200,255,0.05)' : 'rgba(0,200,255,0.1)',
                border: '1px solid rgba(0,200,255,0.4)',
                borderRadius: 2, color: '#00c8ff',
                fontFamily: "'Orbitron', monospace", fontSize: 12,
                fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                boxShadow: loading ? 'none' : '0 0 20px rgba(0,200,255,0.1)'
              }}
                onMouseEnter={e => { if (!loading) { e.target.style.background = 'rgba(0,200,255,0.15)'; e.target.style.boxShadow = '0 0 30px rgba(0,200,255,0.2)'; }}}
                onMouseLeave={e => { e.target.style.background = 'rgba(0,200,255,0.1)'; e.target.style.boxShadow = '0 0 20px rgba(0,200,255,0.1)'; }}
              >
                {loading ? '[ AUTHENTICATING... ]' : '[ INITIATE ACCESS ]'}
              </button>
            </form>
          </div>

          <p style={{
            textAlign: 'center', marginTop: 20,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: 'rgba(0,200,255,0.2)', letterSpacing: 2
          }}>
            RESQNET AI v1.0 // AUTHORIZED PERSONNEL ONLY
          </p>
        </div>
      </div>
    </>
  );
}
