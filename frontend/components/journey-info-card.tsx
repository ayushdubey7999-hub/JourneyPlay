"use client";

import { formatClockDuration } from "@/lib/format";
import { travelModeLabels, type JourneyTravelMode } from "@/lib/ott-data";

type JourneyInfoCardProps = {
  travelMode: JourneyTravelMode;
  route: string;
  journeyLabel: string;
  estimatedJourneySeconds: number;
  remainingJourneySeconds: number;
};

export function JourneyInfoCard({ travelMode, route, journeyLabel, estimatedJourneySeconds, remainingJourneySeconds }: JourneyInfoCardProps) {
  const completedSeconds = Math.max(0, estimatedJourneySeconds - remainingJourneySeconds);
  const progress = estimatedJourneySeconds === 0 ? 0 : Math.min(100, (completedSeconds / estimatedJourneySeconds) * 100);

  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Active Journey Info</span>
          <h2 className="section-title">Stay aligned with the trip, not just the content</h2>
        </div>
        <p className="section-note">The watch surface adapts to the journey duration and route.</p>
      </div>

      <div className="panel journey-panel">
        <div className="journey-grid">
          <div>
            <span className="muted">Travel mode</span>
            <strong>{travelModeLabels[travelMode]}</strong>
          </div>
          <div>
            <span className="muted">Route</span>
            <strong>{route}</strong>
          </div>
          <div>
            <span className="muted">Estimated journey time</span>
            <strong>{formatClockDuration(estimatedJourneySeconds)}</strong>
          </div>
          <div>
            <span className="muted">Remaining journey time</span>
            <strong>{formatClockDuration(remainingJourneySeconds)}</strong>
          </div>
        </div>
        <div className="progress neon">
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="muted">{journeyLabel}</p>
      </div>
    </section>
  );
}
