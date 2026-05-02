import { ChevronRight, Grid3X3, LogOut, Menu, Search, Settings, ShoppingCart, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuthDrawer } from '../context/AuthDrawerContext';
import { useAuth } from '../context/AuthContext';

const profileFields = ['first_name', 'last_name', 'phone', 'address_line', 'city', 'state', 'country'];

export default function Navbar() {
  const [categories, setCategories] = useState([]);
  const [promo, setPromo] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const cart = useCart();
  const authDrawer = useAuthDrawer();
  const auth = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    country: 'Nigeria',
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data.categories)).catch(() => setCategories([]));
    api.get('/promos/active').then(({ data }) => setPromo(data.data.promo)).catch(() => setPromo(null));
  }, []);

  useEffect(() => {
    if (!auth.user) return;
    setProfileForm({
      first_name: auth.user.first_name || '',
      last_name: auth.user.last_name || '',
      phone: auth.user.phone || '',
      address_line: auth.user.address_line || '',
      city: auth.user.city || '',
      state: auth.user.state || '',
      country: auth.user.country || 'Nigeria',
    });
  }, [auth.user]);

  const submit = (event) => {
    event.preventDefault();
    if (query.trim()) navigate(`/category/all?q=${encodeURIComponent(query.trim())}`);
  };

  const openAccount = () => {
    if (!auth.user) {
      authDrawer.openAuth();
      return;
    }
    setAccountOpen((value) => !value);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage('');
    setProfileError('');
    try {
      await auth.updateProfile({ ...profileForm, email: auth.user.email });
      setProfileMessage('Shipping details saved.');
      setAccountOpen(false);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Unable to save profile.');
    }
  };

  const logout = () => {
    auth.logout();
    setAccountOpen(false);
    setSettingsOpen(false);
    navigate('/');
  };

  const fullName = auth.user ? `${auth.user.first_name || ''} ${auth.user.last_name || ''}`.trim() || 'Customer' : 'Account';

  return (
    <header className="site-header">
      {promo && (
        <div className="promo-strip" style={{ backgroundColor: promo.background_color, color: promo.text_color }}>
          <div className="container promo-inner">
            <span className="promo-title">{promo.title}</span>
            {promo.subtitle && <span className="promo-subtitle">{promo.subtitle}</span>}
            {promo.cta_label && promo.cta_url && <Link to={promo.cta_url} className="promo-link">{promo.cta_label}</Link>}
          </div>
        </div>
      )}
      <div className="top-strip">Trusted African products &bull; Secure checkout &bull; Reliable nationwide delivery</div>
      <nav className="navbar container">
        <button className="icon-btn mobile-only" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
        <Link to="/" className="brand">
          <img src="/images/afromarket.jpeg" alt="AFRO VILLAGE MARKET" />
          <span>AFRO VILLAGE MARKET</span>
        </Link>
        <form className="search" onSubmit={submit}>
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Ankara, spices, gadgets..." />
          <button>Search</button>
          {query && <div className="suggestions">Try "{query}" in Fashion, Foodstuff, Home & Living</div>}
        </form>
        <div className="nav-actions">
          <div className="account-wrap">
            <button className="icon-link" onClick={openAccount}><UserRound size={20} /> Account</button>
            {auth.user && (
              <div className={`account-menu ${accountOpen ? 'show' : ''}`}>
                <div className="account-menu-head">
                  <UserRound size={22} />
                  <div>
                    <strong>{fullName}</strong>
                    <span>{auth.user.email}</span>
                  </div>
                </div>
                <button type="button" onClick={() => { setAccountOpen(false); navigate('/dashboard'); }}>
                  <UserRound size={17} /> My Dashboard
                </button>
                <button type="button" onClick={() => { setSettingsOpen(true); setAccountOpen(false); }}>
                  <Settings size={17} /> Shipping Settings
                </button>
                <button type="button" onClick={logout}>
                  <LogOut size={17} /> Logout
                </button>
              </div>
            )}
          </div>
          <button className="cart-button" onClick={() => cart.setOpen(true)}>
            <ShoppingCart size={20} /> <span>{cart.count}</span>
          </button>
        </div>
      </nav>
      {categories.length > 0 && (
        <div className="category-tabs-wrap">
          <div className="category-tabs container">
            {categories.slice(0, 6).map((category) => (
              <NavLink key={category.id} to={`/category/${category.slug}`}>{category.name}</NavLink>
            ))}
            <button onClick={() => setCategoryModalOpen(true)}><Grid3X3 size={17} /> See More</button>
          </div>
        </div>
      )}
      <div className={`mobile-menu ${menuOpen ? 'show' : ''}`}>
        <button className="icon-btn close" onClick={() => setMenuOpen(false)}><X /></button>
        {categories.map((category) => <Link onClick={() => setMenuOpen(false)} key={category.id} to={`/category/${category.slug}`}>{category.name}</Link>)}
      </div>
      <div className={`modal-backdrop ${categoryModalOpen ? 'show' : ''}`} onClick={() => setCategoryModalOpen(false)} />
      <section className={`category-modal ${categoryModalOpen ? 'show' : ''}`} aria-hidden={!categoryModalOpen}>
        <div className="category-modal-head">
          <div>
            <span>Browse Marketplace</span>
            <h2>All Categories</h2>
          </div>
          <button className="icon-btn" onClick={() => setCategoryModalOpen(false)} aria-label="Close categories"><X /></button>
        </div>
        <div className="category-modal-grid">
          {categories.map((category) => (
            <Link className="category-modal-card" onClick={() => setCategoryModalOpen(false)} key={category.id} to={`/category/${category.slug}`}>
              <div>
                <strong>{category.name}</strong>
                <span>{category.product_count} products</span>
              </div>
              <ChevronRight size={18} />
              {category.subcategories?.length > 0 && (
                <p>{category.subcategories.slice(0, 3).map((item) => item.name).join(', ')}</p>
              )}
            </Link>
          ))}
        </div>
      </section>
      {accountOpen && <div className="account-click-away" onClick={() => setAccountOpen(false)} />}
      <div className={`modal-backdrop ${settingsOpen ? 'show' : ''}`} onClick={() => setSettingsOpen(false)} />
      <section className={`profile-modal ${settingsOpen ? 'show' : ''}`} aria-hidden={!settingsOpen}>
        <div className="category-modal-head">
          <div>
            <span>Account Settings</span>
            <h2>Shipping Profile</h2>
          </div>
          <button className="icon-btn" onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X /></button>
        </div>
        <form className="profile-form" onSubmit={saveProfile}>
          {profileMessage && <p className="success">{profileMessage}</p>}
          {profileError && <p className="error">{profileError}</p>}
          {profileFields.map((field) => (
            <label key={field}>
              {field.replaceAll('_', ' ')}
              <input
                required={['first_name', 'last_name', 'address_line', 'city', 'state', 'country'].includes(field)}
                value={profileForm[field] || ''}
                onChange={(event) => setProfileForm({ ...profileForm, [field]: event.target.value })}
              />
            </label>
          ))}
          <button className="primary full">Save Shipping Details</button>
        </form>
      </section>
    </header>
  );
}
