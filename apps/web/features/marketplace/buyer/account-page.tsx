'use client';

import {
  AccountSidebar,
  AddressBook,
  BrowsingHistory,
  PersonalizationPreferences,
  ProfilePanel,
} from './account-sections';
import { authService } from '../../auth/services';
import type { AuthUser } from '../../../lib/api/types';

export function AccountPage({
  pathname,
  notify,
  go,
  user,
}: {
  pathname: string;
  notify: (message: string) => void;
  go: (path: string) => void;
  user: AuthUser;
}) {
  const section = pathname.split('/').pop();
  return (
    <main className="page account-page">
      <header className="account-heading">
        <div className="account-heading-copy">
          <p className="eyebrow">Account</p>
          <h1>{user.name}&apos;s settings</h1>
          <p>Manage your account and preferences.</p>
        </div>
        <button type="button" className="button ghost" onClick={async () => { await authService.logout(); go('/login'); }}>Sign out</button>
      </header>
      <AccountSidebar section={section} />
      <div className="account-content">
        {section === 'addresses' ? (
          <AddressBook notify={notify} />
        ) : section === 'history' ? (
          <BrowsingHistory notify={notify} />
        ) : section === 'personalization' ? (
          <PersonalizationPreferences notify={notify} />
        ) : (
          <ProfilePanel />
        )}
      </div>
    </main>
  );
}
