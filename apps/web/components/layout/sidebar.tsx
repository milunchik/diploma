import type { Role } from '../../lib/marketplace-data';
import { authService } from '../../features/auth/services';

const sellerLinks = [
  ['analytics', 'Analytics', '/seller'],
  ['store', 'Store profile', '/seller/store'],
  ['products', 'Products', '/seller/products'],
  ['orders', 'Orders', '/seller/orders'],
  ['reviews', 'Reviews', '/seller/reviews'],
  ['offers', 'Discounts & offers', '/seller/offers'],
] as const;

const adminLinks = [
  ['overview', 'Overview', '/admin'],
  ['users', 'Users', '/admin/users'],
  ['categories', 'Categories', '/admin/categories'],
  ['moderation', 'Product moderation', '/admin/products'],
  ['reviews', 'Review moderation', '/admin/reviews'],
  ['orders', 'All orders', '/admin/orders'],
  ['offers', 'Special offers', '/admin/offers'],
  ['personalization', 'Personalization', '/admin/personalization'],
  ['segments', 'Buyer segments', '/admin/segments'],
  ['models', 'Models & versions', '/admin/models'],
  ['training', 'Training runs', '/admin/training'],
  ['experiments', 'Experiments', '/admin/experiments'],
] as const;

export function Sidebar({
  role,
  pathname,
  go,
}: {
  role: Role;
  pathname: string;
  go: (path: string) => void;
}) {
  const signOut = async () => {
    await authService.logout();
    go('/login');
  };

  if (role === 'seller') {
    return (
      <aside className="sidebar seller-sidebar">
        <button
          type="button"
          className="seller-brand"
          onClick={() => go('/seller')}
          aria-label="Nexus Market seller home"
        >
          <span className="seller-brand-mark">N</span>
          <span>Nexus Market</span>
        </button>
        <div className="seller-identity">
          <p>Seller cabinet</p>
        </div>
        <nav className="seller-nav" aria-label="Seller cabinet">
          {sellerLinks.map(([icon, label, path]) => (
            <a
              className={`side-link ${pathname === path ? 'active' : ''}`}
              href={path}
              key={path}
              onClick={(event) => {
                event.preventDefault();
                go(path);
              }}
            >
              <CabinetSidebarIcon name={icon} />
              {label}
            </a>
          ))}
        </nav>
        <button type="button" className="sidebar-signout" onClick={() => void signOut()}>
          <span aria-hidden="true">↪</span>
          Sign out
        </button>
      </aside>
    );
  }

  return (
    <aside className="sidebar admin-sidebar">
      <button
        type="button"
        className="seller-brand"
        onClick={() => go('/admin')}
        aria-label="Nexus Market admin home"
      >
        <span className="seller-brand-mark">N</span>
        <span>Nexus Market</span>
      </button>
      <div className="seller-identity admin-identity">
        <p>Admin panel</p>
        <strong>Platform administrator (sample)</strong>
      </div>
      <AdminNavGroup
        label="Platform"
        links={adminLinks.slice(0, 7)}
        pathname={pathname}
        go={go}
      />
      <AdminNavGroup
        label="Recommendation engine"
        links={adminLinks.slice(7)}
        pathname={pathname}
        go={go}
      />
      <button type="button" className="sidebar-signout" onClick={() => void signOut()}>
        <span aria-hidden="true">↪</span>
        Sign out
      </button>
    </aside>
  );
}

function AdminNavGroup({
  label,
  links,
  pathname,
  go,
}: {
  label: string;
  links: readonly (typeof adminLinks)[number][];
  pathname: string;
  go: (path: string) => void;
}) {
  return (
    <div className="admin-nav-group">
      <p>{label}</p>
      <nav aria-label={label}>
        {links.map(([icon, linkLabel, path]) => (
          <a
            className={`side-link ${pathname === path ? 'active' : ''}`}
            href={path}
            key={path}
            onClick={(event) => {
              event.preventDefault();
              go(path);
            }}
          >
            <CabinetSidebarIcon name={icon} />
            {linkLabel}
          </a>
        ))}
      </nav>
    </div>
  );
}

function CabinetSidebarIcon({
  name,
}: {
  name:
    | (typeof sellerLinks)[number][0]
    | (typeof adminLinks)[number][0];
}) {
  const common = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (name === 'analytics' || name === 'overview')
    return (
      <svg {...common}>
        <path d="M5 20V10m7 10V4m7 16v-7M3 20h18" />
      </svg>
    );
  if (name === 'store')
    return (
      <svg {...common}>
        <path d="M4 10v10h16V10M3 10l2-6h14l2 6" />
        <path d="M8 20v-6h8v6M3 10c1.5 2 3.5 2 5 0 1.5 2 3.5 2 5 0 1.5 2 3.5 2 5 0" />
      </svg>
    );
  if (name === 'users')
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 20c.4-4 2.2-6 5.5-6s5.1 2 5.5 6M16 6.5a3 3 0 0 1 0 5.8m1 2.2c2.2.8 3.3 2.6 3.5 5.5" />
      </svg>
    );
  if (name === 'categories')
    return (
      <svg {...common}>
        <path d="M4 4v6h6V4H4Zm10 0v6h6V4h-6ZM4 14v6h6v-6H4Zm10 0v6h6v-6h-6Z" />
      </svg>
    );
  if (name === 'products' || name === 'moderation')
    return (
      <svg {...common}>
        <path d="m12 3 4 2.3v4.5L12 12 8 9.8V5.3L12 3Zm-5 9 4 2.3v4.5L7 21l-4-2.2v-4.5L7 12Zm10 0 4 2.3v4.5L17 21l-4-2.2v-4.5l4-2.3Z" />
      </svg>
    );
  if (name === 'orders')
    return (
      <svg {...common}>
        <path d="m12 3 7 4v10l-7 4-7-4V7l7-4Z" />
        <path d="m5 7 7 4 7-4m-7 4v10" />
      </svg>
    );
  if (name === 'reviews')
    return (
      <svg {...common}>
        <path d="M4 5h16v11H8l-4 4V5Z" />
      </svg>
    );
  if (name === 'personalization')
    return (
      <svg {...common}>
        <path d="M4 7h10m4 0h2M4 17h2m4 0h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </svg>
    );
  if (name === 'segments')
    return (
      <svg {...common}>
        <path d="M12 3v9l7.8 4.5A9 9 0 1 1 12 3Z" />
        <path d="M15 2.8a9 9 0 0 1 7 7.2h-7V2.8Z" />
      </svg>
    );
  if (name === 'models')
    return (
      <svg {...common}>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4" />
      </svg>
    );
  if (name === 'training')
    return (
      <svg {...common}>
        <path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6" />
        <path d="M4 4v4.6h4.6M12 7v5l3 2" />
      </svg>
    );
  if (name === 'experiments')
    return (
      <svg {...common}>
        <path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3" />
        <path d="M8 15h8" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 12 12 3h6l3 3v6l-9 9-9-9Z" />
      <path d="M16 7h.01" />
    </svg>
  );
}
