import { Apple, Eye, EyeOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AuthForm({ mode = 'login', redirectTo = '', onClose, compact = false }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMode, setActiveMode] = useState(mode);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isRegister = activeMode === 'register';
  const isForgot = activeMode === 'forgot';
  const isAdminMode = activeMode === 'admin';
  const targetAfterAuth = redirectTo || new URLSearchParams(location.search).get('redirect') || location.state?.redirectTo || '/dashboard';

  useEffect(() => {
    setActiveMode(mode);
  }, [mode]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    try {
      if (isAdminMode) {
        await auth.adminLogin(form.email, form.password);
        onClose?.();
        navigate('/admin');
        return;
      }

      if (isForgot) {
        await api.post('/auth/forgot-password', { email: form.email });
        setNotice('If the account exists, a reset link has been sent.');
        return;
      }

      if (isRegister) {
        await auth.register(form);
      } else {
        try {
          await auth.login(form.email, form.password);
          onClose?.();
          navigate(targetAfterAuth);
          return;
        } catch (customerError) {
          try {
            await auth.adminLogin(form.email, form.password);
            onClose?.();
            navigate('/admin');
            return;
          } catch (adminError) {
            throw customerError;
          }
        }
      }

      onClose?.();
      navigate(targetAfterAuth);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed.');
    }
  };

  const switchMode = (nextMode) => {
    setActiveMode(nextMode);
    setError('');
    setNotice('');
  };

  return (
    <div className={`modern-auth ${compact ? 'compact' : ''}`}>
      {onClose && (
        <div className="modern-auth-close-row">
          <button type="button" className="close-text-button" onClick={onClose}><X size={17} /> Close</button>
        </div>
      )}

      <form className="modern-auth-form" onSubmit={submit}>
        <h2>{isRegister ? 'Create Account' : isForgot ? 'Reset Password' : isAdminMode ? 'Admin Login' : 'Login'}</h2>
        {error && <p className="error">{error}</p>}
        {notice && <p className="success">{notice}</p>}

        {isRegister && (
          <div className="auth-two-col">
            <label>First Name<input required placeholder="Enter first name" value={form.first_name} onChange={(event) => setForm({ ...form, first_name: event.target.value })} /></label>
            <label>Last Name<input required placeholder="Enter last name" value={form.last_name} onChange={(event) => setForm({ ...form, last_name: event.target.value })} /></label>
          </div>
        )}

        <label>
          Email Address or Phone Number
          <input type="text" required placeholder="Enter Email Address OR Phone Number" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>

        {isRegister && (
          <label>Phone Number<input placeholder="Enter phone number" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
        )}

        {!isForgot && (
          <label>
            <span className="auth-label-row">
              Password
              {!isRegister && !isAdminMode && <button type="button" className="inline-link" onClick={() => switchMode('forgot')}>Forgot Password?</button>}
            </span>
            <span className="password-wrap">
              <input type={showPassword ? 'text' : 'password'} required minLength={isRegister ? 8 : undefined} placeholder="Enter Password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
              <button type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />} {showPassword ? 'Hide' : 'Show'}</button>
            </span>
          </label>
        )}

        <button className="primary auth-submit">{isRegister ? 'Sign Up' : isForgot ? 'Send Reset Link' : 'Login'}</button>

        {!isForgot && !isAdminMode && (
          <>
            <div className="auth-divider"><span>OR</span></div>
            <div className="social-row">
              <button type="button" className="social-button"><span className="google-mark">G</span> {isRegister ? 'Sign up with Google' : 'Login with Google'}</button>
              <button type="button" className="social-button"><Apple size={18} fill="currentColor" /> {isRegister ? 'Sign up with Apple' : 'Login with Apple'}</button>
            </div>
          </>
        )}

        {!isAdminMode && (
          <button type="button" className="auth-switch" onClick={() => switchMode(isRegister ? 'login' : 'register')}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        )}
      </form>
    </div>
  );
}
