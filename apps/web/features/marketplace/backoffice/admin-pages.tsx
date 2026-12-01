'use client';

import { Metrics, MiniTable, Status } from '../../../components/ui';
import { SettingsBody } from './settings-page';
import { TableBody } from './table-body';
import { marketplaceService } from '../services';
import { CategoriesPage } from './categories-page';
import { AdminReviewPage } from './admin-review-page';
import { AdminOfferPage } from './admin-offer-page';

export function AdminBody({
  pathname,
  notify,
}: {
  pathname: string;
  notify: (m: string) => void;
}) {
  const adminRows = marketplaceService.getAdminRows();
  if (pathname === '/admin/categories') return <CategoriesPage notify={notify} />;
  if (pathname === '/admin/reviews') return <AdminReviewPage />;
  if (pathname === '/admin/offers') return <AdminOfferPage notify={notify} />;
  if (pathname === '/admin')
    return (
      <>
        <Metrics
          labels={['GMV', 'Active buyers', 'Orders', 'Recommendation CTR']}
          values={['1.84M UAH', '12,480', '3,921', '8.4%']}
        />
        <div className="detail-grid">
          <div className="panel">
            <h2>GMV overview</h2>
            <div className="chart">
              {[40, 55, 49, 70, 62, 76, 72, 90, 84, 100].map((n, i) => (
                <div className="bar" style={{ height: `${n}%` }} key={i}>
                  <span>{i + 1}W</span>
                </div>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>System health</h2>
            <p>
              Recommendation service <Status>active</Status>
            </p>
            <p>
              Catalog moderation <Status>pending</Status>
            </p>
            <p>
              Event ingestion <Status>active</Status>
            </p>
          </div>
        </div>
        <div className="panel">
          <h2>Recent activity</h2>
          <MiniTable rows={adminRows} />
        </div>
      </>
    );
  if (pathname === '/admin/personalization')
    return <SettingsBody notify={notify} />;
  if (pathname === '/admin/segments')
    return (
      <TableBody
        heading="Customer segments"
        rows={[
          'New customers',
          'Active buyers',
          'Home enthusiasts',
          'High value',
        ].map((x, i) => ({
          id: `SEG-${i + 1}`,
          title: x,
          detail: `${[1240, 3820, 860, 412][i]} members`,
          status: 'active',
          value: 'View',
        }))}
        notify={notify}
      />
    );
  if (pathname === '/admin/models')
    return (
      <TableBody
        heading="Models and versions"
        rows={[
          'Hybrid recommender v3',
          'Content similarity v2',
          'Popularity baseline',
        ].map((x, i) => ({
          id: `MOD-${i + 1}`,
          title: x,
          detail: `Version ${i + 1}.0`,
          status: i === 0 ? 'active' : 'approved',
          value: 'Open',
        }))}
        notify={notify}
      />
    );
  if (pathname === '/admin/training')
    return (
      <TableBody
        heading="Training runs"
        rows={[
          'Hybrid v3 training',
          'Cold start evaluation',
          'Weekly refresh',
        ].map((x, i) => ({
          id: `RUN-${i + 1}`,
          title: x,
          detail: 'Dataset 2026.11',
          status: i === 0 ? 'running' : 'completed',
          value: 'Details',
        }))}
        notify={notify}
      />
    );
  if (pathname === '/admin/experiments')
    return (
      <TableBody
        heading="Experiments"
        rows={[
          'Homepage ranking A/B',
          'Offer explanation test',
          'Cold start layout',
        ].map((x, i) => ({
          id: `EXP-${i + 1}`,
          title: x,
          detail: '2 variants',
          status: i === 1 ? 'completed' : 'running',
          value: 'Results',
        }))}
        notify={notify}
      />
    );
  return (
    <TableBody
      heading={pathname.split('/').pop()?.replaceAll('-', ' ') ?? 'Admin'}
      rows={adminRows}
      notify={notify}
    />
  );
}
