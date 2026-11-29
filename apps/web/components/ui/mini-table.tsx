import type { Row } from '../../lib/marketplace-data';
import { Status } from './status';

export function MiniTable({
  rows,
  action,
}: {
  rows: Row[];
  action?: (label: string) => void;
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Details</th>
            <th scope="col">Status</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>
                <b>{row.title}</b>
              </td>
              <td className="muted">{row.detail}</td>
              <td>
                <Status>{row.status}</Status>
              </td>
              <td>
                {action ? (
                  <button
                    type="button"
                    className="button ghost small"
                    onClick={() => action(row.value)}
                  >
                    {row.value}
                  </button>
                ) : (
                  row.value
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
