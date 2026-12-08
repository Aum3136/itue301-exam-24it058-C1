import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function getStoredCustomer() {
  try {
    const raw = localStorage.getItem('sp_customer');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(getStoredCustomer);
  const [token, setToken] = useState(() => localStorage.getItem('sp_token'));
  const [role, setRole] = useState(() => localStorage.getItem('sp_role'));

  function login(customerData, authToken) {
    const resolvedRole = customerData?.role || 'customer';
    localStorage.setItem('sp_customer', JSON.stringify(customerData));
    localStorage.setItem('sp_token', authToken);
    localStorage.setItem('sp_role', resolvedRole);
    setCustomer(customerData);
    setToken(authToken);
    setRole(resolvedRole);
  }

  function logout() {
    localStorage.removeItem('sp_customer');
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_role');
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
