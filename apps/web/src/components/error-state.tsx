import { Button } from "@/components/button";

interface ErrorStateProps {
  title: string;
  subtitle?: string;
  onRetry?: () => void;
  actionLabel?: string;
}

export function ErrorState({ title, subtitle, onRetry, actionLabel }: ErrorStateProps): JSX.Element {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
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
