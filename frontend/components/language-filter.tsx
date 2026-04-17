"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { selectBooking, setBookingLanguage } from "@/lib/redux/slices/bookingSlice";

const LANGUAGES = ["Hindi", "English", "Tamil", "Telugu", "Kannada", "Marathi"];

export function LanguageFilter() {
  const dispatch = useAppDispatch();
  const booking = useAppSelector(selectBooking);

  return (
    <div className="language-filter">
      <span className="muted">Filter by language:</span>
      <div className="language-chips">
        {LANGUAGES.map((lang) => (
          <button
            key={lang}
            type="button"
            className={`pill-chip ${booking.selectedLanguage === lang ? "active" : ""}`}
            onClick={() => dispatch(setBookingLanguage(lang))}
          >
            {lang}
          </button>
        ))}
      </div>
    </div>
  );
}
