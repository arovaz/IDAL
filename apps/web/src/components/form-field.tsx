import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps): JSX.Element {
  return (
    <div className="form-row">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint ? <small>{hint}</small> : null}
      {error ? <small style={{ color: "#b34b2f" }}>{error}</small> : null}
    </div>
  );
}
