import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import GamePage from './pages/GamePage';

const AppContent = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="App">
      {isAuthenticated ? <GamePage /> : <LoginPage />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
