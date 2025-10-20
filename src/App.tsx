import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Scan from './pages/Scan';
import Quiz from './pages/Quiz';
import Report from './pages/Report';
import Admin from './pages/Admin';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<string>('login');
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user && currentPage !== 'register') {
    return <Login onNavigate={setCurrentPage} />;
  }

  if (!user && currentPage === 'register') {
    return <Register onNavigate={setCurrentPage} />;
  }

  switch (currentPage) {
    case 'login':
      return <Login onNavigate={setCurrentPage} />;
    case 'register':
      return <Register onNavigate={setCurrentPage} />;
    case 'scan':
      return <Scan onNavigate={setCurrentPage} />;
    case 'quiz':
      return <Quiz onNavigate={setCurrentPage} />;
    case 'report':
      return <Report onNavigate={setCurrentPage} />;
    case 'admin':
      return <Admin onNavigate={setCurrentPage} />;
    default:
      return <Scan onNavigate={setCurrentPage} />;
  }
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
