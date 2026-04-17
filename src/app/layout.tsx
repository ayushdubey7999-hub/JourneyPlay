import type { ReactNode } from "react";
import Link from "next/link";

import { AppStateProvider } from "@/components/app-state-provider";
import "./globals.css";

const navigation: Array<{ href: "/" | "/travel" | "/account" | "/partner" | "/admin"; label: string }> = [
  { href: "/travel", label: "Travel" },
  { href: "/account", label: "Account" },
  { href: "/partner", label: "Partner" },
  { href: "/admin", label: "Admin" }
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="shell">
        <AppStateProvider>
          <div className="topbar">
            <div className="topbar-inner">
              <Link href="/" className="brand">
                <span className="brand-mark">J</span>
                JourneyPlay
              </Link>
              <nav className="nav" aria-label="Primary navigation">
                {navigation.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
                <Link href="/login" className="button secondary">
                  Login
                </Link>
              </nav>
            </div>
          </div>
          <main>{children}</main>
          <footer className="footer">
            <span>JourneyPlay demo platform</span>
            <span>Travel, OTT access, partner tooling, and admin controls in one flow.</span>
          </footer>
        </AppStateProvider>
      </body>
    </html>
  );
}
