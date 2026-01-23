import { Button } from "@/components/button";

interface ErrorStateProps {
  title: string;
  subtitle?: string;
  details?: string;
  onRetry?: () => void;
  actionLabel?: string;
}

export function ErrorState({ title, subtitle, details, onRetry, actionLabel }: ErrorStateProps): JSX.Element {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
          {details ? <p style={{ marginTop: "8px", color: "rgba(40, 37, 32, 0.7)" }}>{details}</p> : null}
        </div>
        {onRetry && actionLabel ? (
          <Button type="button" variant="secondary" onClick={onRetry}>
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
