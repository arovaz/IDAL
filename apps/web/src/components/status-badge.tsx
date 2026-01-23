interface StatusBadgeProps {
  label: string;
  variant: "active" | "warning" | "danger" | "neutral";
}

export function StatusBadge({ label, variant }: StatusBadgeProps): JSX.Element {
  return (
    <span className="badge" data-variant={variant}>
      {label}
    </span>
  );
}
