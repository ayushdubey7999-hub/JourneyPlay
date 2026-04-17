import Link from "next/link";

import { TimeWalletPanel } from "@/components/time-wallet-panel";
import { formatDateTime } from "@/lib/format";
import { getBookingById, getOfferingById, getSessionById } from "@/lib/store";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function readValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value ?? "";
}

export default async function BookingConfirmPage({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = await searchParams;
  const bookingId = readValue(params?.bookingId);
  const sessionId = readValue(params?.sessionId);
  const booking = bookingId ? await getBookingById(bookingId) : undefined;
  const session = sessionId ? await getSessionById(sessionId) : undefined;
  const offering = booking ? await getOfferingById(booking.offeringId) : undefined;

  if (!booking || !session || !offering) {
    return (
      <section className="section card">
        <h1 className="section-title">Booking confirmation</h1>
        <p className="section-note">
          The booking is not available yet. Create one from the travel details page to activate the full confirmation state.
        </p>
        <Link href="/travel" className="button primary">
          Search travel
        </Link>
      </section>
    );
  }

  return (
    <section className="section page-grid">
      <div className="card stack">
        <span className="eyebrow">Booking confirmed</span>
        <h1 className="section-title">Your journey is locked in.</h1>
        <p className="section-note">
          {offering.title} has been booked and an OTT session is available immediately.
        </p>

        <div className="detail-list">
          <div>
            <span>Reference</span>
            <span>{booking.bookingReference}</span>
          </div>
          <div>
            <span>Travel date</span>
            <span>{booking.travelDate}</span>
          </div>
          <div>
            <span>OTT access starts</span>
            <span>{formatDateTime(session.startedAt)}</span>
          </div>
          <div>
            <span>Ends</span>
            <span>{formatDateTime(session.expiresAt)}</span>
          </div>
        </div>

        <div className="split-actions">
          <Link href={`/session/${session.id}`} className="button primary">
            Open session viewer
          </Link>
          <Link href="/account" className="button secondary">
            View account
          </Link>
        </div>
      </div>

      <aside className="form-shell stack">
        <h2 className="section-title">Session summary</h2>
        <TimeWalletPanel compact />
        <div className="content-list">
          <div className="content-row">
            <div>
              <strong>Allocated session</strong>
              <small>{session.id}</small>
            </div>
          </div>
          <div className="content-row">
            <div>
              <strong>Remaining window</strong>
              <small>{formatDateTime(session.startedAt)} to {formatDateTime(session.expiresAt)}</small>
            </div>
          </div>
          <div className="content-row">
            <div>
              <strong>Route inventory</strong>
              <small>{offering.availableSeats} seats currently available on {offering.title}.</small>
            </div>
          </div>
        </div>
      </aside>
    </section>
  );
}
