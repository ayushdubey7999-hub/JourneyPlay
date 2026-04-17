import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";

export const metadata = {
  title: "Admin - Settings | JourneyPlay",
  description: "Language, regional, and system settings"
};

export default function AdminSettingsPage() {
  return (
    <AdminDashboardLayout activeTab="settings">
      <section className="section stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow accent">⚙️ Settings</span>
            <h2 className="section-title">Language and system controls</h2>
          </div>
        </div>
        <div className="panel stack">
          <p className="section-note">Language, regional settings, alerts, and monitoring controls coming soon...</p>
        </div>
      </section>
    </AdminDashboardLayout>
  );
}
