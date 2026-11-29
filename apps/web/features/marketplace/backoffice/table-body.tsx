'use client';

import { MiniTable } from '../../../components/ui';
import type { Row } from '../../../lib/marketplace-data';

export function TableBody({
  heading,
  rows,
  notify,
}: {
  heading: string;
  rows: Row[];
  notify: (m: string) => void;
}) {
  return (
    <div className="panel">
      <div className="filterbar">
        <input placeholder={`Search ${heading.toLowerCase()}`} />
        <select>
          <option>All statuses</option>
          <option>Active</option>
          <option>Pending</option>
          <option>Completed</option>
        </select>
      </div>
      <h2 style={{ textTransform: 'capitalize' }}>{heading}</h2>
      <MiniTable
        rows={rows}
        action={(label) => notify(`${label} opened in local demo`)}
      />
    </div>
  );
}
