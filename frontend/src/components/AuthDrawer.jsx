import AuthForm from './AuthForm';
import { useAuthDrawer } from '../context/AuthDrawerContext';

export default function AuthDrawer() {
  const drawer = useAuthDrawer();

  return (
    <>
      <div className={`drawer-backdrop ${drawer.open ? 'show' : ''}`} onClick={() => drawer.setOpen(false)} />
      <aside className={`auth-drawer ${drawer.open ? 'show' : ''}`} aria-hidden={!drawer.open}>
        <AuthForm compact mode={drawer.mode} redirectTo={drawer.redirectTo} onClose={() => drawer.setOpen(false)} />
      </aside>
    </>
  );
}
