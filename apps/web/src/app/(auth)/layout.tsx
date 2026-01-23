import type { ReactNode } from "react";

import { AuthHero } from "@/components/auth-hero";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps): JSX.Element {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <AuthHero />
      </aside>
      <main className="auth-main">{children}</main>
    </div>
  );
}
