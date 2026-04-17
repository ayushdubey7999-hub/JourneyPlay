import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookingForm } from "@/components/booking-form";
import { formatCurrency } from "@/lib/format";
import { getOfferingById, getPartnerById } from "@/lib/store";
import { getRequestUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OfferingDetailsPage({ params }: { params: Promise<{ offeringId: string }> }) {
  const { offeringId } = await params;
  const offering = await getOfferingById(offeringId);
  if (!offering) {
    notFound();
  }

  const partner = await getPartnerById(offering.partnerId);
  const requestHeaders = await headers();
  const user = await getRequestUser(requestHeaders);
  const defaultTravelDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return (
    <>
      <section className="section page-grid">
        <div className="card stack">
          <div className="pill">{offering.travelMode}</div>
          <h1 className="section-title">{offering.title}</h1>
          <p className="section-note">
            {offering.origin} to {offering.destination} · {offering.duration} · {formatCurrency(offering.price)}
          </p>

          <div className="detail-list">
            <div>
              <span>Partner</span>
              <span>{partner?.name ?? "Unknown partner"}</span>
            </div>
            <div>
              <span>Departure</span>
              <span>{offering.departure}</span>
            </div>
            <div>
              <span>Rating</span>
              <span>{offering.rating}</span>
            </div>
            <div>
              <span>Available seats</span>
              <span>{offering.availableSeats}</span>
            </div>
            <div>
              <span>OTT bundle</span>
              <span>{offering.bundleName}</span>
            </div>
          </div>

          <div className="split-actions">
            {offering.tags.map((tag) => (
              <span key={tag} className="pill">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <aside className="form-shell stack">
          <h2 className="section-title">Book now</h2>
          <p className="section-note">
            Booking will be created for {user.name} ({user.role}) using the current authenticated request context.
          </p>
          <BookingForm
            offeringId={offering.id}
            userId={user.id}
            userRole={user.role}
            price={Number(offering.price)}
            defaultTravelDate={defaultTravelDate}
          />
          <Link href="/travel" className="button secondary">
            Back to search
          </Link>
        </aside>
      </section>
    </>
  );
}
