import { notFound } from "next/navigation";

import { SessionViewer } from "@/components/session-viewer";
import { getBookingById, getContentById, getOfferingById, getSessionById, listContent } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const session = await getSessionById(sessionId);
  if (!session) {
    notFound();
  }

  const booking = await getBookingById(session.bookingId);
  const offering = booking ? await getOfferingById(booking.offeringId) : undefined;
  const catalog = offering ? (await listContent({ partnerId: offering.partnerId, page: 1, pageSize: 100 })).items : [];
  const fallbackCatalog = (await listContent({ page: 1, pageSize: 100 })).items;

  return (
    <section className="section stack">
      <div className="section-heading">
        <div>
          <h1 className="section-title">OTT session viewer</h1>
          <p className="section-note">Count down the current access window, browse content, and top up the session if the trip runs long.</p>
        </div>
      </div>
      <SessionViewer session={session} content={catalog.length > 0 ? catalog : fallbackCatalog} bookingReference={booking?.bookingReference ?? session.id} />
      {(await getContentById("content-runner")) ? null : null}
    </section>
  );
}
