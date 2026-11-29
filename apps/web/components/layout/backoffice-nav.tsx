import type { Role } from '../../lib/marketplace-data';

export function BackofficeNav({ role }: { role: Role }) {
  return (
    <header className="topbar">
      <span className="brand">
        nexus<span>.</span>
      </span>
      <span className="pill">{role}</span>
      <div style={{ marginLeft: 'auto' }} className="muted">
        Demo workspace
      </div>
      <span className="avatar">AM</span>
    </header>
  );
}
