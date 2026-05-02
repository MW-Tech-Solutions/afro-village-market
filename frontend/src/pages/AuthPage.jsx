import { useSearchParams } from 'react-router-dom';
import AuthForm from '../components/AuthForm';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const requestedMode = searchParams.get('mode');
  const redirectTo = searchParams.get('redirect') || '';
  const initialMode = ['login', 'register', 'admin', 'forgot'].includes(requestedMode) ? requestedMode : 'login';

  return (
    <section className="auth-page">
      <div className="auth-panel-page">
        <AuthForm mode={initialMode} redirectTo={redirectTo} />
      </div>
    </section>
  );
}
