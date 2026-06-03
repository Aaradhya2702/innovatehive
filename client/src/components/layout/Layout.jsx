import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your workday' },
  '/tasks': { title: 'My Tasks', subtitle: 'Track your assigned work' },
  '/attendance': { title: 'Attendance', subtitle: 'Check-in and track hours' },
  '/reports': { title: 'Daily Reports', subtitle: 'Submit your EOD report' },
  '/tickets': { title: 'Support Tickets', subtitle: 'Raise and track issues' },
  '/leave': { title: 'Leave Management', subtitle: 'Apply and track leaves' },
  '/admin': { title: 'Admin Dashboard', subtitle: 'Monitor your team' },
};

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { title, subtitle } = TITLES[location.pathname] || { title: 'InnovateHive', subtitle: '' };

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Topbar
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="page-body animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
