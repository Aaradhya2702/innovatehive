import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Layout from './components/layout/Layout';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Attendance from './pages/Attendance';
import Reports from './pages/Reports';
import Tickets from './pages/Tickets';
import Leave from './pages/Leave';
import AdminDashboard from './pages/AdminDashboard';
import useAuthStore from './store/authStore';

const pageTitles = {
  dashboard: { title: 'Dashboard', subtitle: 'Overview of your workday' },
  tasks: { title: 'My Tasks', subtitle: 'Track your assigned work' },
  attendance: { title: 'Attendance', subtitle: 'Check-in and track hours' },
  reports: { title: 'Daily Reports', subtitle: 'Submit your EOD report' },
  tickets: { title: 'Support Tickets', subtitle: 'Raise and track issues' },
  leave: { title: 'Leave Management', subtitle: 'Apply and track leaves' },
  admin: { title: 'Admin Dashboard', subtitle: 'Monitor your team' },
};

const App = () => {
  const { user } = useAuthStore();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            fontSize: '14px',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected layout wrapper */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/leave" element={<Leave />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
