import React, { createContext, useState, useEffect, useMemo } from 'react';
import { getStoredTheme, setStoredTheme } from '../utils/storage';

export const ThemeContext = createContext(null);

const ACCOUNT_TYPE_KEY = 'keryx_account_type';
const readAccountType = () => {
  const stored = localStorage.getItem(ACCOUNT_TYPE_KEY);
  return stored === 'private' ? 'private' : 'public';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getStoredTheme());
  const [accountType, setAccountTypeState] = useState(readAccountType);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(ACCOUNT_TYPE_KEY, accountType);
  }, [accountType]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setAccountType = (next) => setAccountTypeState(next === 'private' ? 'private' : 'public');

  const value = useMemo(() => ({
    theme,
    toggleTheme,
    setTheme,
    accountType,
    setAccountType,
    isPrivateAccount: accountType === 'private',
  }), [theme, accountType]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
