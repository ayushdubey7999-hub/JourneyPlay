import type { ReactNode } from "react";

type DashboardLayoutProps = {
  children: ReactNode;
  sidebar?: ReactNode;
  className?: string;
};

export function DashboardLayout({ children, sidebar, className }: DashboardLayoutProps) {
  return (
    <div className={`dashboard-layout ${sidebar ? "has-sidebar" : ""} ${className ?? ""}`.trim()}>
      {sidebar ? <aside className="dashboard-sidebar">{sidebar}</aside> : null}
      <div className="dashboard-main">{children}</div>
    </div>
  );
}