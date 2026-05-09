import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import Announcements from './pages/Announcements';
import Classes from './pages/Classes';
import Dashboard from './pages/Dashboard';
import Fees from './pages/Fees';
import Reports from './pages/Reports';
import Students from './pages/Students';
import Subjects from './pages/Subjects';
import Teachers from './pages/Teachers';
import { SchoolDataProvider } from './context/SchoolDataContext';

const App = () => {
  return (
    <SchoolDataProvider>
      <BrowserRouter>
        <div className="app-shell">
          <AdminLayout>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/announcements" element={<Announcements />} />
            </Routes>
          </AdminLayout>
        </div>
      </BrowserRouter>
    </SchoolDataProvider>
  );
};

export default App;
