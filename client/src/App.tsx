import { lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchMe } from './store/authSlice';
import type { AppDispatch } from './store';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/Layout';
import Login from './pages/Login/Login';

const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Members = lazy(() => import('./pages/Members/Members'));
const Payments = lazy(() => import('./pages/Payments/Payments'));
const Attendance = lazy(() => import('./pages/Attendance/Attendance'));
const Plans = lazy(() => import('./pages/Plans/Plans'));
const EquipmentPage = lazy(() => import('./pages/Equipment/Equipment'));
const Users = lazy(() => import('./pages/Users/Users'));
const Website = lazy(() => import('./pages/Website/Website'));

export default function App() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(fetchMe());
    }
  }, [dispatch]);

  return (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route
            path="members"
            element={
              <ProtectedRoute permission="members:view">
                <Members />
              </ProtectedRoute>
            }
          />
          <Route
            path="payments"
            element={
              <ProtectedRoute permission="payments:view">
                <Payments />
              </ProtectedRoute>
            }
          />
          <Route
            path="attendance"
            element={
              <ProtectedRoute permission="attendance:view">
                <Attendance />
              </ProtectedRoute>
            }
          />
          <Route
            path="plans"
            element={
              <ProtectedRoute permission="members:manage">
                <Plans />
              </ProtectedRoute>
            }
          />
          <Route
            path="equipment"
            element={
              <ProtectedRoute permission="equipment:view">
                <EquipmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRoute permission="users:manage">
                <Users />
              </ProtectedRoute>
            }
          />
          <Route
            path="website"
            element={
              <ProtectedRoute permission="website:manage">
                <Website />
              </ProtectedRoute>
            }
          />
        </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
