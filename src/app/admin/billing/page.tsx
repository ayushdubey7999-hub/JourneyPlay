import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";

export const metadata = {
  title: "Admin - Billing | JourneyPlay",
  description: "Revenue and partner billing management"
};

export default function AdminBillingPage() {
  return (
    <AdminDashboardLayout activeTab="billing">
      <section className="section stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow accent">💰 Revenue & Billing</span>
            <h2 className="section-title">Partner payments and financials</h2>
          </div>
        </div>
        <div className="panel stack">
          <p className="section-note">Billing and revenue management dashboard coming soon...</p>
        </div>
      </section>
    </AdminDashboardLayout>
  );
}
