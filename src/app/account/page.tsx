import { headers } from "next/headers";

import { DashboardLayout } from "@/components/dashboard-layout";
import { getRequestUser } from "@/lib/auth";
import { getBookingsForUser, getOfferingById, getSessionsForUser } from "@/lib/store";
import { AccountCenter } from "@/components/account-center";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getRequestUser(await headers());
  const bookings = await getBookingsForUser(user.id);
  const sessions = await getSessionsForUser(user.id);

  const offeringTitles = await Promise.all(bookings.map((booking) => getOfferingById(booking.offeringId)));

  const bookingViews = bookings.map((booking, index) => ({
    id: booking.id,
    bookingReference: booking.bookingReference,
    travelDate: booking.travelDate,
    total: booking.total,
    sessionId: booking.sessionId,
    offeringTitle: offeringTitles[index]?.title ?? booking.offeringId,
    offeringId: booking.offeringId
  }));

  const sessionViews = sessions.map((session) => ({
    id: session.id,
    status: session.status,
    startedAt: session.startedAt,
    expiresAt: session.expiresAt,
    contentLimit: session.contentLimit,
    contentUsed: session.contentUsed
  }));

  return (
    <DashboardLayout>
      <AccountCenter user={user} bookings={bookingViews} sessions={sessionViews} />
    </DashboardLayout>
  );
}
