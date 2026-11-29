'use client';

import { useState } from 'react';
import { MiniTable } from '../../../components/ui';

export function SettingsBody({ notify }: { notify: (m: string) => void }) {
  const [weight, setWeight] = useState(60);
  return (
    <>
      <div className="panel">
        <h2>Global personalization</h2>
        <div className="form-grid">
          <label className="field">
            Default method
            <select defaultValue="hybrid">
              <option value="hybrid">Hybrid</option>
              <option>Popularity</option>
              <option>Content based</option>
              <option>Collaborative</option>
            </select>
          </label>
          <label className="field">
            Default surface
            <select defaultValue="home">
              <option value="home">Home</option>
              <option>Catalog</option>
              <option>Search</option>
            </select>
          </label>
        </div>
      </div>
      <div className="panel">
        <h2>Hybrid algorithm weights</h2>
        <label className="field">
          Behavior based — {weight}%
          <input
            type="range"
            min="0"
            max="100"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Content based — {100 - weight}%
          <input type="range" min="0" max="100" value={100 - weight} readOnly />
        </label>
        <button
          className="button"
          onClick={() => notify('Recommendation configuration saved')}
        >
          Save configuration
        </button>
      </div>
      <div className="panel">
        <h2>Event weights</h2>
        <MiniTable
          rows={['product_view', 'like', 'wishlist_add', 'purchase'].map(
            (x, i) => ({
              id: x,
              title: x,
              detail: 'User event',
              status: 'active',
              value: `${[1, 3, 5, 10][i]} ×`,
            }),
          )}
        />
      </div>
    </>
  );
}
