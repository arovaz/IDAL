interface StatCardProps {
  label: string;
  value: string;
  caption?: string;
}

export function StatCard({ label, value, caption }: StatCardProps): JSX.Element {
  return (
    <div className="card reveal">
      <div className="card-header">
        <h2>{label}</h2>
      </div>
      <p style={{ fontSize: "2rem", margin: 0, fontWeight: 600 }}>{value}</p>
      {caption ? <p style={{ margin: 0, color: "rgba(15, 18, 15, 0.6)" }}>{caption}</p> : null}
    </div>
  );
}
