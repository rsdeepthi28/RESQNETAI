import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GISPage from './pages/GISPage';
import DamagePage from './pages/DamagePage';
import ReliefPage from './pages/ReliefPage';
import './index.css';

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{
      minHeight: '100vh', background: '#020b14',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Orbitron', monospace", color: '#00c8ff', letterSpacing: 4, fontSize: 12
    }}>
      INITIALIZING RESQNET...
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#020b14' }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
          <Route path="/gis"       element={<ProtectedLayout><GISPage /></ProtectedLayout>} />
          <Route path="/damage"    element={<ProtectedLayout><DamagePage /></ProtectedLayout>} />
          <Route path="/relief"    element={<ProtectedLayout><ReliefPage /></ProtectedLayout>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
