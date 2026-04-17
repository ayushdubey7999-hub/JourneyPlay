import { AdminDashboardLayout } from "@/components/admin-dashboard-layout";
import { PartnerManagement } from "@/components/partner-management";

export const metadata = {
  title: "Admin - Partners | JourneyPlay",
  description: "Manage travel and OTT partners"
};

export default function AdminPartnersPage() {
  return (
    <AdminDashboardLayout activeTab="partners">
      <PartnerManagement />
    </AdminDashboardLayout>
  );
}
