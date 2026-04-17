import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";

export const metadata = {
  title: "Admin - Analytics | JourneyPlay",
  description: "JourneyPlay admin control hub - Analytics dashboard"
};

export default function AdminPage() {
  return (
    <AdminDashboardLayout activeTab="dashboard">
      <AnalyticsDashboard />
    </AdminDashboardLayout>
  );
}
