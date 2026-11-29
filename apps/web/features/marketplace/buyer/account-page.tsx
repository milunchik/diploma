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
  const title =
    section === 'addresses'
      ? 'Addresses'
      : section === 'history'
        ? 'Browsing history'
        : section === 'personalization'
          ? 'Personalization'
          : 'Profile';

  return (
    <main className="page">
      <div className="layout-with-sidebar">
        <AccountSidebar section={section} />
        <div>
          <div className="page-title">
            <div>
              <p className="eyebrow">Your settings</p>
              <h1>{title}</h1>
            </div>
          </div>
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
      </div>
    </main>
  );
}
