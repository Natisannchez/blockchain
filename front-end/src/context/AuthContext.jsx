import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken]   = useState(localStorage.getItem('token'));
  const [voter, setVoter]   = useState(JSON.parse(localStorage.getItem('voter') || 'null'));

  const login = (tkn, v) => {
    localStorage.setItem('token', tkn);
    localStorage.setItem('voter', JSON.stringify(v));
    setToken(tkn);
    setVoter(v);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('voter');
    setToken(null);
    setVoter(null);
  };

  const updateVoter = (data) => {
    const updated = { ...voter, ...data };
    localStorage.setItem('voter', JSON.stringify(updated));
    setVoter(updated);
  };

  return (
    <AuthContext.Provider value={{ token, voter, login, logout, updateVoter }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
