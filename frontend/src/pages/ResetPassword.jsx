import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/auth/reset-password', { token: params.get('token'), password });
      setMessage('Password reset successful. You can now login.');
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed.');
    }
  };

  return (
    <section className="auth-page">
      <form className="panel auth-panel" onSubmit={submit}>
        <h1>Set New Password</h1>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <input type="password" minLength="8" placeholder="New password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <button className="primary full">Reset Password</button>
        <Link className="muted" to="/login">Back to login</Link>
      </form>
    </section>
  );
}
