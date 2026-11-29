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
  return (
    <div className="layout-with-sidebar">
      <Sidebar role={role} pathname={pathname} go={go} />
      <main className="dashboard">
        <div className="page-title">
          <div>
            <p className="eyebrow">
              {role === 'seller' ? 'North Studio' : 'Nexus Market'}
            </p>
            <h1 style={{ textTransform: 'capitalize' }}>{title}</h1>
          </div>
          <button
            className="button"
            onClick={() => notify('Action opened in local demo')}
          >
            {role === 'seller' ? 'Add product' : 'Create new'}
          </button>
        </div>
        {role === 'seller' ? (
          <SellerBody pathname={pathname} notify={notify} />
        ) : (
          <AdminBody pathname={pathname} notify={notify} />
        )}
      </main>
    </div>
  );
}
