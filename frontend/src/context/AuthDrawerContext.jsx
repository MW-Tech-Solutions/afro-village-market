import { createContext, useContext, useMemo, useState } from 'react';

const AuthDrawerContext = createContext(null);

export function AuthDrawerProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [redirectTo, setRedirectTo] = useState('');
  const [mode, setMode] = useState('login');

  const openAuth = (options = {}) => {
    setMode(options.mode || 'login');
    setRedirectTo(options.redirectTo || '');
    setOpen(true);
  };

  const closeAuth = () => setOpen(false);

  const value = useMemo(
    () => ({ open, setOpen, redirectTo, setRedirectTo, mode, setMode, openAuth, closeAuth }),
    [open, redirectTo, mode],
  );

  return <AuthDrawerContext.Provider value={value}>{children}</AuthDrawerContext.Provider>;
}

export const useAuthDrawer = () => useContext(AuthDrawerContext);
