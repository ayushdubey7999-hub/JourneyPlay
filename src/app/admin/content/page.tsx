import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";
import { ContentBundleManagement } from "@/components/content-bundle-management";

export const metadata = {
  title: "Admin - Content & Bundles | JourneyPlay",
  description: "Manage OTT content and travel bundles"
};

export default function AdminContentPage() {
  return (
    <AdminDashboardLayout activeTab="content">
      <ContentBundleManagement />
    </AdminDashboardLayout>
  );
}
