'use client';

export function StoreBody({ notify }: { notify: (m: string) => void }) {
  return (
    <div className="panel">
      <div className="form-grid">
        <label className="field">
          Store name
          <input defaultValue="North Studio" />
        </label>
        <label className="field">
          Slug
          <input defaultValue="north-studio" />
        </label>
        <label className="field full">
          Description
          <textarea defaultValue="Objects and essentials for a considered everyday." />
        </label>
        <label className="field">
          Status
          <select defaultValue="Active">
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </label>
      </div>
      <div className="form-actions">
        <button
          className="button"
          onClick={() => notify('Store details saved')}
        >
          Save store
        </button>
      </div>
    </div>
  );
}
