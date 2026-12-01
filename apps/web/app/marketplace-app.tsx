'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { authService } from '../features/auth/services';
import { BuyerNav } from '../components/layout';
import { AuthPage } from '../features/auth/components/auth-page';
import { BackofficeScreen } from '../features/marketplace/backoffice/backoffice-screen';
import { BuyerScreen } from '../features/marketplace/buyer/buyer-screen';
import { useMarketplaceState } from '../features/marketplace/hooks/use-marketplace-state';
import { RoleSelectionPage, UiKitPreview } from '../features/marketplace/components/marketplace-components';
import type { AuthUser } from '../lib/api/types';

export function MarketplaceApp() {
  const pathname = usePathname();
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const restoreAttempted = useRef(false);
  const go = (path: string) => router.push(path);
  const {
    cart,
    liked,
    notify,
    role,
    setCart,
    setLiked,
    setRole,
    toast,
  } = useMarketplaceState(pathname, go);
  const isPublicRoute = pathname === '/login' || pathname === '/signup' || pathname === '/welcome' || pathname === '/ui-kit';

  useEffect(() => {
    if (isPublicRoute) return undefined;
    if (restoreAttempted.current) return undefined;
    restoreAttempted.current = true;
    let active = true;
    authService.restore().then((user) => {
      if (!active) return;
      setAuthReady(true);
      if (user) {
        setCurrentUser(user);
        setRole(user.role);
        const requestedRole = pathname.startsWith('/seller') ? 'seller' : pathname.startsWith('/admin') ? 'admin' : pathname.startsWith('/shop') ? 'buyer' : null;
        if (requestedRole && requestedRole !== user.role) router.replace(user.role === 'buyer' ? '/shop' : `/${user.role}`);
      }
      else if (pathname !== '/welcome' && pathname !== '/login' && pathname !== '/signup' && pathname !== '/ui-kit') router.replace('/login');
    });
    return () => { active = false; };
  }, [isPublicRoute, pathname, router, setRole]);
  const isBackoffice = role !== 'buyer';
  const isUiKit = pathname === '/ui-kit';
  const isWelcome = pathname === '/welcome';
  const isAuth = pathname === '/login' || pathname === '/signup';

  if (!authReady && !isAuth && !isWelcome && !isUiKit) return <main className="page"><p className="muted">Restoring your session…</p></main>;
  return (
    <div className="app-shell">
      {isUiKit || isWelcome || isBackoffice || isAuth ? null : (
        <BuyerNav cartCount={cart.length} likedCount={liked.length} go={go} />
      )}
      {isAuth ? <AuthPage mode={pathname === '/signup' ? 'signup' : 'login'} go={go} onAuthenticated={(user) => { restoreAttempted.current = true; setCurrentUser(user); setRole(user.role); setAuthReady(true); }} /> : isWelcome ? <RoleSelectionPage go={go} /> : isUiKit ? <UiKitPreview notify={notify} /> : isBackoffice ? (
        <BackofficeScreen
          role={role}
          pathname={pathname}
          go={go}
          notify={notify}
        />
      ) : currentUser ? (
        <BuyerScreen
          pathname={pathname}
          go={go}
          user={currentUser}
          liked={liked}
          setLiked={setLiked}
          cart={cart}
          setCart={setCart}
          notify={notify}
        />
      ) : <main className="page"><p className="muted">Loading your profile…</p></main>}
      {!isAuth && toast ? (
        <div
          className="notice"
          role="status"
          style={{
            position: 'fixed',
            left: 24,
            bottom: 24,
            zIndex: 50,
            boxShadow: '0 8px 24px #19352a22',
          }}
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
