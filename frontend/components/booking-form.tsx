"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { formatCurrency } from "@/lib/format";
import { apiClient } from "@/lib/api-client";
import { useAppState } from "@/components/app-state-provider";

type BookingFormProps = {
  offeringId: string;
  userId: string;
  userRole: string;
  price: number;
  defaultTravelDate?: string;
};

export function BookingForm({ offeringId, userId, userRole, price, defaultTravelDate }: BookingFormProps) {
  const router = useRouter();
  const { authToken, refresh } = useAppState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const travelDate = String(formData.get("travelDate") ?? defaultTravelDate ?? "");
    const passengers = Number(formData.get("passengers") ?? 1);

    try {
      const payload = await apiClient.bookings.create(
        { offeringId, travelDate, passengers, userId },
        {
          "x-user-id": userId,
          "x-user-role": userRole,
          "x-auth-token": authToken ?? undefined
        }
      );

      refresh();
      router.push(`/travel/confirm?bookingId=${payload.booking.id}&sessionId=${payload.session.id}`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to create booking");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="travelDate">Travel date</label>
          <input id="travelDate" name="travelDate" type="date" defaultValue={defaultTravelDate} required />
        </div>
        <div className="field">
          <label htmlFor="passengers">Passengers</label>
          <input id="passengers" name="passengers" type="number" min="1" max="6" defaultValue={1} required />
        </div>
      </div>

      <div className="content-row">
        <div>
          <strong>{formatCurrency(price)}</strong>
          <small>Per booking, plus OTT session access</small>
        </div>
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Confirm booking"}
        </button>
      </div>

      {error ? <p className="muted">{error}</p> : null}
    </form>
  );
}
