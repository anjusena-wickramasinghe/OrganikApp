import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch { return {}; }
}

function isTokenExpired(token) {
  try {
    const { exp } = decodeToken(token);
    return exp ? Date.now() / 1000 > exp : true;
  } catch { return true; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    if (!token || isTokenExpired(token)) {
      localStorage.clear();
      return null;
    }
    const name = localStorage.getItem('name');
    const role = localStorage.getItem('role');
    const storedUserId = localStorage.getItem('userId');
    // get userId from storage OR decode from token as fallback
    const claims = decodeToken(token);
    const userId = storedUserId
      ? parseInt(storedUserId)
      : parseInt(claims.nameid || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || 0);
    return { token, name, role, userId };
  });

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('name', data.name);
    localStorage.setItem('role', data.role);
    localStorage.setItem('userId', String(data.userId));
    setUser({ ...data, userId: data.userId });
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
