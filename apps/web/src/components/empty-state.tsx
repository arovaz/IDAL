import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function EmptyState({ title, subtitle, action }: EmptyStateProps): JSX.Element {
  return (
    <div className="card">
      <h2>{title}</h2>
      {subtitle ? <p>{subtitle}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}
