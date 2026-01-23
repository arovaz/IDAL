interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps): JSX.Element {
  return (
    <div className="card">
      <p>{label}</p>
    </div>
  );
}
