'use client';

import {
  AccountSidebar,
  AddressBook,
  BrowsingHistory,
  PersonalizationPreferences,
  ProfilePanel,
} from './account-sections';

export function AccountPage({
  pathname,
  notify,
}: {
  pathname: string;
  notify: (message: string) => void;
}) {
  const section = pathname.split('/').pop();
  return (
    <main className="page account-page">
      <header className="account-heading">
        <p className="eyebrow">Account</p>
        <h1>Olena Kovalenko</h1>
        <p>Sample buyer profile</p>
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
          <ProfilePanel notify={notify} />
        )}
      </div>
    </main>
  );
}
