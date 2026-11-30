'use client';

import { useState } from 'react';
import { Button, Dialog, MiniTable } from '../../../components/ui';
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
  const [selected, setSelected] = useState<Row | null>(null);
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
        action={setSelected}
      />
      <Dialog open={selected !== null} eyebrow="Record details" title={selected?.title ?? ''} description={selected ? `${selected.id} · ${selected.detail}` : undefined} onClose={() => setSelected(null)} size="small" footer={<Button onClick={() => { if (selected) notify(`${selected.title} opened in local demo`); setSelected(null); }}>Close</Button>}>
        {selected ? <dl className="modal-detail-list"><div><dt>Status</dt><dd>{selected.status}</dd></div><div><dt>Value</dt><dd>{selected.value}</dd></div></dl> : null}
      </Dialog>
    </div>
  );
}
