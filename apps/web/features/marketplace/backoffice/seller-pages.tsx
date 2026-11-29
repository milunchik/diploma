'use client';

import { money } from '../../../lib/marketplace-data';
import { Metrics, MiniTable } from '../../../components/ui';
import { StoreBody } from './store-page';
import { TableBody } from './table-body';
import { marketplaceService } from '../services';
import { SellerProductsPage } from './seller-products-page';

export function SellerBody({
  pathname,
  notify,
}: {
  pathname: string;
  notify: (m: string) => void;
}) {
  const adminRows = marketplaceService.getAdminRows();
  const products = marketplaceService.getProducts();
  if (pathname === '/seller/store') return <StoreBody notify={notify} />;
  if (pathname === '/seller/products')
    return (
      <SellerProductsPage products={products.slice(0, 5)} notify={notify} />
    );
  if (pathname === '/seller/orders')
    return (
      <TableBody
        heading="Orders"
        rows={adminRows.map((r, i) => ({
          ...r,
          id: `SO-10${i + 1}`,
          title: r.title,
          detail: 'North Studio',
          status: i ? 'shipped' : 'processing',
          value: r.value,
        }))}
        notify={notify}
      />
    );
  if (pathname === '/seller/reviews')
    return (
      <TableBody
        heading="Reviews"
        rows={adminRows.map((r, i) => ({
          ...r,
          id: `REV-${i + 1}`,
          title: [
            'Great quality',
            'Lovely packaging',
            'Not as expected',
            'Perfect fit',
          ][i],
          detail: '4.' + (9 - i) + ' stars',
          status: i === 2 ? 'pending' : 'approved',
          value: 'Reply',
        }))}
        notify={notify}
      />
    );
  if (pathname === '/seller/offers')
    return (
      <TableBody
        heading="Offers"
        rows={adminRows.map((r, i) => ({
          ...r,
          id: `OFF-${i + 1}`,
          title: [
            'Spring edit',
            'Wishlist welcome',
            'Bundle & save',
            'Free delivery',
          ][i],
          detail: 'Percentage discount',
          status: i === 3 ? 'draft' : 'published',
          value: ['15%', '10%', '20%', 'Free'][i],
        }))}
        notify={notify}
      />
    );
  return (
    <>
      <Metrics
        labels={['Revenue', 'Orders', 'Conversion', 'Products']}
        values={['184,920 UAH', '248', '4.8%', '42']}
      />
      <div className="panel">
        <h2>Sales performance</h2>
        <div className="chart">
          {[35, 48, 42, 68, 54, 79, 91, 73, 86, 100].map((n, i) => (
            <div className="bar" style={{ height: `${n}%` }} key={i}>
              <span>
                {
                  [
                    'Jan',
                    'Feb',
                    'Mar',
                    'Apr',
                    'May',
                    'Jun',
                    'Jul',
                    'Aug',
                    'Sep',
                    'Oct',
                  ][i]
                }
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Top products</h2>
        <MiniTable
          rows={products.slice(0, 4).map((p) => ({
            id: `#${p.id}`,
            title: p.title,
            detail: `${p.stock} sold`,
            status: 'active',
            value: money(p.price),
          }))}
        />
      </div>
    </>
  );
}
