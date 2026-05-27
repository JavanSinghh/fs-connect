import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useStore from './store/useStore';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import InteractiveBackground from './components/InteractiveBackground';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const user = useStore((state) => state.user);

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen">
        <InteractiveBackground />
        <Router>
          <Routes>
            <Route path="/" element={
              user ? (
                user.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
              ) : (
                <Auth />
              )
            } />
            
            <Route path="/dashboard" element={
              user ? (
                user.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <Dashboard />
              ) : (
                <Navigate to="/" replace />
              )
            } />

            <Route path="/admin" element={
              user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/dashboard" replace />
            } />
          </Routes>
        </Router>
      </div>
    </ErrorBoundary>
  );
}

export default App;
