"use client";

import type { Offering } from "@/lib/store";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { selectOttPack, setRecommendedPack } from "@/lib/redux/slices/ottPackSlice";
import { useEffect } from "react";

type JourneyDurationIndicatorProps = {
  offering: Offering | null;
};

export function JourneyDurationIndicator({ offering }: JourneyDurationIndicatorProps) {
  const dispatch = useAppDispatch();
  const ottPack = useAppSelector(selectOttPack);

  useEffect(() => {
    if (!offering) return;

    // Extract hours from duration string (e.g., "3h 45m" -> 3.75)
    const durationParts = offering.duration.split(" ");
    const hours = parseInt(durationParts[0]) || 0;
    const minutes = durationParts.length > 2 ? parseInt(durationParts[2]) : 0;
    const totalHours = hours + minutes / 60;

    // Recommend pack based on journey duration
    let recommendedId = "pack-2h";
    if (totalHours <= 1.5) {
      recommendedId = "pack-1h";
    } else if (totalHours <= 3) {
      recommendedId = "pack-2h";
    } else if (totalHours <= 8) {
      recommendedId = "pack-5h";
    } else {
      recommendedId = "pack-full";
    }

    dispatch(setRecommendedPack(recommendedId));
  }, [offering, dispatch]);

  if (!offering) return null;

  const recommendedPack = ottPack.packs.find((p) => p.id === ottPack.recommendedPackId);

  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">⏱️ Journey Duration Indicator</span>
          <h2 className="section-title">Viewing time matched to your trip</h2>
        </div>
        <p className="section-note">We&apos;ve recommended a pack based on your journey length</p>
      </div>

      <div className="journey-indicator-grid">
        <div className="indicator-card">
          <div className="indicator-stat">
            <span className="muted">Journey Duration</span>
            <strong className="text-2xl">{offering.duration}</strong>
          </div>
        </div>

        <div className="indicator-card">
          <div className="indicator-stat">
            <span className="muted">Recommended Pack</span>
            {recommendedPack ? (
              <>
                <strong className="text-2xl">{recommendedPack.name}</strong>
                <p className="muted text-sm">{recommendedPack.description}</p>
              </>
            ) : (
              <strong>Select a pack</strong>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
