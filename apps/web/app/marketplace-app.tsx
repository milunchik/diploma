'use client';

import { usePathname, useRouter } from 'next/navigation';
import { BuyerNav } from '../components/layout';
import { AuthPage } from '../features/auth/components/auth-page';
import { BackofficeScreen } from '../features/marketplace/backoffice/backoffice-screen';
import { BuyerScreen } from '../features/marketplace/buyer/buyer-screen';
import { useMarketplaceState } from '../features/marketplace/hooks/use-marketplace-state';
import { RoleSelectionPage, UiKitPreview } from '../features/marketplace/components/marketplace-components';

export function MarketplaceApp() {
  const pathname = usePathname();
  const router = useRouter();
  const go = (path: string) => router.push(path);
  const {
    cart,
    liked,
    notify,
    role,
    saved,
    setCart,
    setLiked,
    setSaved,
    switchRole,
    toast,
  } = useMarketplaceState(pathname, go);
  const isBackoffice = role !== 'buyer';
  const isUiKit = pathname === '/ui-kit';
  const isWelcome = pathname === '/welcome';
  const isAuth = pathname === '/login' || pathname === '/signup';

  return (
    <div className="app-shell">
      {isUiKit || isWelcome || isBackoffice || isAuth ? null : (
        <BuyerNav cartCount={cart.length} savedCount={saved.length} go={go} />
      )}
      {isAuth ? <AuthPage mode={pathname === '/signup' ? 'signup' : 'login'} go={go} /> : isWelcome ? <RoleSelectionPage go={go} /> : isUiKit ? <UiKitPreview notify={notify} /> : isBackoffice ? (
        <BackofficeScreen
          role={role}
          pathname={pathname}
          go={go}
          notify={notify}
        />
      ) : (
        <BuyerScreen
          pathname={pathname}
          go={go}
          liked={liked}
          setLiked={setLiked}
          saved={saved}
          setSaved={setSaved}
          cart={cart}
          setCart={setCart}
          notify={notify}
        />
      )}
      {!isAuth ? <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 50 }}>
        <label>
          <span className="sr-only">Development role</span>
          <select
            aria-label="Development role switcher"
            value={role}
            onChange={(event) => switchRole(event.target.value)}
          >
            <option value="buyer">Dev: Buyer</option>
            <option value="seller">Dev: Seller</option>
            <option value="admin">Dev: Admin</option>
          </select>
        </label>
      </div> : null}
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
