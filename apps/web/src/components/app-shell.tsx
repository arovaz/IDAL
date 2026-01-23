import type { ReactNode } from "react";

import { SideNav } from "@/components/side-nav";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps): JSX.Element {
  return (
    <div className="app-shell">
      <SideNav />
      <main className="content">{children}</main>
    </div>
  );
}
