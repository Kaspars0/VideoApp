import { createContext, useContext, useState } from 'react';
import * as api from './api';
import { initials } from './utils';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  const save = (token, u) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };

  const doLogin = async (username, password) => {
    const res = await api.login(username, password);
    save(res.token, { username, firstname: res.firstname, lastname: res.lastname });
  };

  const doRegister = async (data) => {
    const res = await api.register(data);
    save(res.token, {
      username: data.username, firstname: data.firstname, lastname: data.lastname,
    });
  };

  const doLogout = async () => {
    try { await api.logout(); } catch { /* token may already be invalid */ }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user, doLogin, doRegister, doLogout,
    initials: user ? initials(user.firstname, user.lastname) || user.username[0].toUpperCase() : '',
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}