import type { Role } from '../../lib/marketplace-data';

const sellerLinks = [
  ['▦', 'Overview', '/seller'],
  ['▣', 'My store', '/seller/store'],
  ['□', 'Products', '/seller/products'],
  ['◫', 'Orders', '/seller/orders'],
  ['☆', 'Reviews', '/seller/reviews'],
  ['%', 'Offers', '/seller/offers'],
] as const;

const adminLinks = [
  ['▦', 'Overview', '/admin'],
  ['♙', 'Users', '/admin/users'],
  ['◇', 'Categories', '/admin/categories'],
  ['□', 'Moderation', '/admin/products'],
  ['☆', 'Reviews', '/admin/reviews'],
  ['◫', 'Orders', '/admin/orders'],
  ['%', 'Offers', '/admin/offers'],
  ['◈', 'Personalization', '/admin/personalization'],
  ['◌', 'Segments', '/admin/segments'],
  ['⌁', 'Models', '/admin/models'],
  ['▶', 'Training runs', '/admin/training'],
  ['⚗', 'Experiments', '/admin/experiments'],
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
  const links = role === 'seller' ? sellerLinks : adminLinks;

  return (
    <aside className="sidebar">
      <h2>{role === 'seller' ? 'Seller hub' : 'Admin console'}</h2>
      <small>Workspace</small>
      {links.map(([icon, label, path]) => (
        <a
          className={`side-link ${pathname === path ? 'active' : ''}`}
          href={path}
          key={path}
          onClick={(event) => {
            event.preventDefault();
            go(path);
          }}
        >
          <span aria-hidden="true">{icon}</span>
          {label}
        </a>
      ))}
    </aside>
  );
}
