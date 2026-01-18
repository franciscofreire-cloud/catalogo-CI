import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreSelector } from './components/StoreSelector';
import { Catalog } from './components/Catalog';
import { AdminDashboard } from './components/AdminDashboard';
import { Login } from './components/Login';

const AppContent: React.FC = () => {
  const { activeStore } = useApp();
  const { user, isLoading } = useAuth();
  const [route, setRoute] = useState<string>(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Handle Admin Routing
  if (route === '#admin') {
    if (!user) {
      return <Login onLoginSuccess={() => { }} />;
    }
    return <AdminDashboard />;
  }

  // Handle Public Routing
  if (activeStore) {
    return <Catalog />;
  }

  return (
    <div className="relative overflow-hidden">
      <StoreSelector />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
};

export default App;
