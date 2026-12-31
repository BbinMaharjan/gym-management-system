import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { FireOutlined } from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  permission?: string;
}

export default function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          background: '#0b1220',
          color: 'rgba(255,255,255,0.55)',
          fontSize: 13,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #075fac 0%, #06b6d4 100%)',
            boxShadow: '0 8px 24px rgba(6,182,212,0.3)',
            animation: 'pulseSoft 1.4s ease-in-out infinite',
          }}
        >
          <FireOutlined style={{ fontSize: 25, color: '#fff' }} />
        </div>
        Loading your workspace…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (permission && user && user.role !== 'superadmin') {
    if (!Array.isArray(user.permissions) || !user.permissions.includes(permission)) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
