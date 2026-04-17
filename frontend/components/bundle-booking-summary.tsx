"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { selectBooking, addBooking } from "@/lib/redux/slices/bookingSlice";
import { selectOttPack } from "@/lib/redux/slices/ottPackSlice";
import { formatRupee } from "@/lib/format";
import type { Offering } from "@/lib/store";

type BundleBookingSummaryProps = {
  selectedOffering: Offering | null;
  onBookingComplete: () => void;
};

export function BundleBookingSummary({ selectedOffering, onBookingComplete }: BundleBookingSummaryProps) {
  const dispatch = useAppDispatch();
  const booking = useAppSelector(selectBooking);
  const ottPack = useAppSelector(selectOttPack);

  if (!selectedOffering || !booking.selectedPackId) {
    return null;
  }

  const selectedPack = ottPack.packs.find((p) => p.id === booking.selectedPackId);
  if (!selectedPack) return null;

  const totalPrice = selectedOffering.price + selectedPack.price;

  const handleBooking = () => {
    const bookingItem = {
      id: `booking-${Date.now()}`,
      journeyId: selectedOffering.id,
      packId: selectedPack.id,
      offeringId: selectedOffering.id,
      journeyDuration: parseInt(selectedOffering.duration.split(" ")[0]) * 60,
      packDuration: selectedPack.hours * 60,
      selectedLanguage: booking.selectedLanguage,
      totalPrice,
      bookingDate: new Date().toISOString(),
      watchTimeRemaining: selectedPack.hours * 3600
    };

    dispatch(addBooking(bookingItem));
    onBookingComplete();
  };

  return (
    <div className="sticky-summary">
      <div className="summary-card">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow accent">📦 Bundle Summary</span>
            <h2 className="section-title">Ready to book?</h2>
          </div>
        </div>

        <div className="summary-details">
          <div className="summary-row">
            <span className="muted">Journey</span>
            <strong>
              {selectedOffering.origin} → {selectedOffering.destination}
            </strong>
          </div>
          <div className="summary-row">
            <span className="muted">Travel Mode</span>
            <strong className="capitalize">{selectedOffering.travelMode}</strong>
          </div>
          <div className="summary-row">
            <span className="muted">Entertainment Pack</span>
            <strong>{selectedPack.name}</strong>
          </div>
          <div className="summary-row">
            <span className="muted">Language</span>
            <strong>{booking.selectedLanguage}</strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-row highlight">
            <span className="muted">Total Price</span>
            <strong>{formatRupee(totalPrice)}</strong>
          </div>
        </div>

        <button type="button" className="button primary full-width" onClick={handleBooking}>
          Book With Ticket
        </button>
      </div>
    </div>
  );
}
