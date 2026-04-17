import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";

export const metadata = {
  title: "Admin - Sessions | JourneyPlay",
  description: "Manage traveler sessions and watch time"
};

export default function AdminSessionsPage() {
  return (
    <AdminDashboardLayout activeTab="sessions">
      <section className="section stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow accent">🎫 Traveler Sessions</span>
            <h2 className="section-title">Monitor active sessions</h2>
          </div>
        </div>
        <div className="panel stack">
          <p className="section-note">Session management and monitoring dashboard coming soon...</p>
        </div>
      </section>
    </AdminDashboardLayout>
  );
}
