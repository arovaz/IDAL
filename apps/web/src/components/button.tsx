import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  isLoading?: boolean;
}

function buildButtonClassName(variant: "primary" | "secondary" | "ghost", className: string | undefined): string {
  const baseClassName: string = "button";
  const variantClassName: string = `button-${variant}`;
  const extraClassName: string = className ?? "";
  return `${baseClassName} ${variantClassName} ${extraClassName}`.trim();
}

export function Button({ variant = "primary", isLoading = false, className, disabled, children, ...rest }: ButtonProps): JSX.Element {
  const isDisabled: boolean = Boolean(disabled || isLoading);
  const buttonClassName: string = buildButtonClassName(variant, className);
  return (
    <button className={buttonClassName} disabled={isDisabled} {...rest}>
      {children}
    </button>
  );
}
