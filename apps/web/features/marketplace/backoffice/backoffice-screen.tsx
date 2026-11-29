'use client';

import type { Role } from '../../../lib/marketplace-data';
import { AdminBody } from './admin-pages';
import { SellerBody } from './seller-pages';
import { Sidebar } from '../../../components/layout';
import { getBackofficeTitle } from '../navigation/routes';

export function BackofficeScreen({
  role,
  pathname,
  go,
  notify,
}: {
  role: Role;
  pathname: string;
  go: (p: string) => void;
  notify: (m: string) => void;
}) {
  const title = getBackofficeTitle(pathname);
  const isSeller = role === 'seller';
  const isSellerProducts = isSeller && pathname === '/seller/products';
  const isAdminPersonalization =
    role === 'admin' && pathname === '/admin/personalization';
  return (
    <div
      className={`layout-with-sidebar ${isSeller ? 'seller-layout' : 'admin-layout'}`}
    >
      <Sidebar role={role} pathname={pathname} go={go} />
      <main
        className={`dashboard ${isSeller ? 'seller-dashboard' : 'admin-dashboard'}`}
      >
        {isAdminPersonalization ? null : (
          <div className={isSeller ? 'seller-page-title' : 'page-title'}>
            <div>
              <p className="eyebrow">
                {isSeller ? 'Seller cabinet' : 'Nexus Market'}
              </p>
              <h1 style={{ textTransform: 'capitalize' }}>{title}</h1>
              {isSellerProducts ? <p>5 products in your store</p> : null}
            </div>
            {!isSeller || isSellerProducts ? (
              <button
                className={isSeller ? 'seller-add-button' : 'button'}
                onClick={() => notify('Action opened in local demo')}
              >
                {isSeller ? (
                  <>
                    <span aria-hidden="true">＋</span> Add product
                  </>
                ) : (
                  'Create new'
                )}
              </button>
            ) : null}
          </div>
        )}
        {role === 'seller' ? (
          <SellerBody pathname={pathname} notify={notify} />
        ) : (
          <AdminBody pathname={pathname} notify={notify} />
        )}
      </main>
    </div>
  );
}
