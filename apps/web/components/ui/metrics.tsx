export function Metrics({
  labels,
  values,
}: {
  labels: string[];
  values: string[];
}) {
  return (
    <div className="metric-grid">
      {labels.map((label, index) => (
        <div className="metric" key={label}>
          <span className="muted">{label}</span>
          <div className="value">{values[index]}</div>
          <div className="trend">↑ {index + 2}.4% this month</div>
        </div>
      ))}
    </div>
  );
}
