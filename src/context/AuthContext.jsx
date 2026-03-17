/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

// Password is set in code - change this to your desired password
// IMPORTANT: Change 'your-password-here' to your actual password
const APP_PASSWORD = 'asdfghjkl';

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  // No auto-login - user must login every time
  const [user, setUser] = useState(null);
  const loading = false;

  const login = async (password) => {
    if (password === APP_PASSWORD) {
      const userData = { id: 'albab', name: 'albab' };
      localStorage.setItem('token', 'personal-token');
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Check if this is first login (welcome message)
      const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
      if (!hasSeenWelcome) {
        localStorage.setItem('hasSeenWelcome', 'true');
        localStorage.setItem('showWelcome', 'true');
      }
      
      setUser(userData);
      return { success: true };
    } else {
      return { success: false, error: 'Invalid password' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export { useAuth, AuthProvider };

