import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import AuthDrawer from './AuthDrawer';
import CartDrawer from './CartDrawer';
import CookieConsent from './CookieConsent';
import Footer from './Footer';

export default function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <main>
        <Outlet />
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <AuthDrawer />
      <CartDrawer />
      <CookieConsent />
      <Footer />
    </>
  );
}
