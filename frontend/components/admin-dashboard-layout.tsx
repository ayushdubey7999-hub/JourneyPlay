"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";

type AdminTab = "dashboard" | "partners" | "content" | "sessions" | "billing" | "settings";

type AdminDashboardLayoutProps = {
  children: React.ReactNode;
  activeTab: AdminTab;
};

export function AdminDashboardLayout({ children, activeTab }: AdminDashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs: { id: AdminTab; label: string; icon: string; href: Route }[] = [
    { id: "dashboard", label: "Analytics", icon: "📊", href: "/admin" },
    { id: "partners", label: "Partners", icon: "🤝", href: "/admin/partners" },
    { id: "content", label: "Content & Bundles", icon: "🎬", href: "/admin/content" },
    { id: "sessions", label: "Sessions", icon: "🎫", href: "/admin/sessions" },
    { id: "billing", label: "Billing", icon: "💰", href: "/admin/billing" },
    { id: "settings", label: "Settings", icon: "⚙️", href: "/admin/settings" }
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          {sidebarOpen && <span className="sidebar-title">JourneyPlay Admin</span>}
        </div>

        <nav className="sidebar-nav">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
              title={tab.label}
            >
              <span className="nav-icon">{tab.icon}</span>
              {sidebarOpen && <span className="nav-label">{tab.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-item logout">
            🚪 {sidebarOpen && "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-header">
          <div className="header-info">
            <h1>Admin Control Hub</h1>
            <p>Manage JourneyPlay operations</p>
          </div>
          <div className="header-actions">
            <button type="button" className="button secondary">
              🔔 Alerts
            </button>
            <button type="button" className="button secondary">
              👤 Admin
            </button>
          </div>
        </div>

        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
