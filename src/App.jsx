import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'react-calendar/dist/Calendar.css';

import { StudyProvider, useStudy } from './context/StudyContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Tasks from './pages/Tasks';
import Revision from './pages/Revision';
import AITools from './pages/AITools';

function ToastWrapper() {
  const { theme } = useStudy();
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnHover
      theme={theme === 'dark' ? 'dark' : 'light'}
    />
  );
}

function AppRoutes({ onLogout }) {
  return (
    <Layout onLogout={onLogout}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/revision" element={<Revision />} />
        <Route path="/ai-tools" element={<AITools />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  // Check for existing session
  const [user, setUser] = useState(() => {
    const currentId = localStorage.getItem('sc_current_user');
    if (!currentId) return null;
    const stored = localStorage.getItem(`sc_account_${currentId}`);
    if (!stored) return null;
    try { return JSON.parse(stored); } catch { return null; }
  });

  const handleLogin = (account) => setUser(account);

  const handleLogout = () => {
    localStorage.removeItem('sc_current_user');
    setUser(null);
  };

  // Apply theme on initial load even before login
  useEffect(() => {
    const theme = localStorage.getItem('sc_theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const font = localStorage.getItem('sc_font') || 'inter';
    document.documentElement.setAttribute('data-font', font);
  }, []);

  return (
    <BrowserRouter>
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <StudyProvider user={user}>
          <AppRoutes onLogout={handleLogout} />
          <ToastWrapper />
        </StudyProvider>
      )}
    </BrowserRouter>
  );
}
