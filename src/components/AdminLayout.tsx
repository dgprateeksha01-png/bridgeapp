import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: '📊' },
  { label: 'Students', to: '/students', icon: '👨‍🎓' },
  { label: 'Teachers', to: '/teachers', icon: '👩‍🏫' },
  { label: 'Classes', to: '/classes', icon: '🏫' },
  { label: 'Subjects', to: '/subjects', icon: '📚' },
  { label: 'Fees', to: '/fees', icon: '💰' },
  { label: 'Reports', to: '/reports', icon: '📈' },
  { label: 'Announcements', to: '/announcements', icon: '📢' },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <aside className="sidebar">
        <div>
          <div className="logo">Bridge App</div>
          <p className="sidebar-subtitle">Principal dashboard for managing students, teachers, classes, subjects, fees, reports, and announcements.</p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main">{children}</main>
    </>
  );
};

export default AdminLayout;
