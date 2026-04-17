import { headers } from "next/headers";
import Link from "next/link";

import { DashboardLayout } from "@/components/dashboard-layout";
import { getRequestUser } from "@/lib/auth";
import { getOfferingsForPartner, getPartnerById, getPartners, listContent } from "@/lib/store";
import { PartnerCenter } from "@/components/partner-center";

export const dynamic = "force-dynamic";

export default async function PartnerPage() {
  const user = await getRequestUser(await headers());
  const partners = await getPartners();
  const partner = partners.find((item) => item.ownerUserId === user.id) ?? (await getPartnerById(partners[0]?.id ?? ""));

  if (!partner || (user.role !== "partner" && user.role !== "admin")) {
    return (
      <DashboardLayout>
        <section className="section card stack">
          <h1 className="section-title">Partner dashboard</h1>
          <p className="section-note">Use the local login flow and a partner role to access the dashboard.</p>
          <Link href="/login?next=/partner" className="button primary">
            Start partner login
          </Link>
        </section>
      </DashboardLayout>
    );
  }

  const offerings = await getOfferingsForPartner(partner.id);
  const contentResult = await listContent({ partnerId: partner.id, page: 1, pageSize: 100 });

  return (
    <DashboardLayout>
      <PartnerCenter partner={partner} offerings={offerings} content={contentResult.items} />
    </DashboardLayout>
  );
}
