'use client';

import { useState } from 'react';
import { Button, Dialog } from '../../../components/ui';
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
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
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
            {!isSeller ? (
              <button
                className={isSeller ? 'seller-add-button' : 'button'}
                onClick={() => setCreateOpen(true)}
              >
                Create new
              </button>
            ) : null}
          </div>
        )}
        {role === 'seller' ? (
          <SellerBody pathname={pathname} notify={notify} />
        ) : (
          <AdminBody pathname={pathname} notify={notify} />
        )}
        <Dialog open={createOpen} eyebrow="Administration" title="Create record" description="Create a local frontend record for the current admin workspace." onClose={() => setCreateOpen(false)} size="medium" footer={<><Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button><Button onClick={() => { setCreateOpen(false); notify(`${name || 'Record'} created locally`); setName(''); setDescription(''); }}>Create record</Button></>}>
          <div className="modal-form"><label className="field">Name<input value={name} onChange={event => setName(event.target.value)} placeholder="Enter a name" /></label><label className="field">Description<textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Add a short description" /></label></div>
        </Dialog>
      </main>
    </div>
  );
}
