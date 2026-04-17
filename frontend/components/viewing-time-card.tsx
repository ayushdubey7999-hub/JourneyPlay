"use client";

import { formatClockDuration } from "@/lib/format";

type ViewingTimeCardProps = {
  remainingSeconds: number;
  purchasedPackName: string;
  lowTime: boolean;
  countdownLabel: string;
  onBuyMoreTime: () => void;
};

export function ViewingTimeCard({ remainingSeconds, purchasedPackName, lowTime, countdownLabel, onBuyMoreTime }: ViewingTimeCardProps) {
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const progress = Math.min(100, (remainingSeconds / (4 * 60 * 60)) * 100);

  return (
    <section className="time-wallet card home-hero-card">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Viewing Time Status</span>
          <h2 className="section-title">Remaining Watch Time</h2>
        </div>
        <button type="button" className="button primary" onClick={onBuyMoreTime}>
          Buy More Time
        </button>
      </div>

      <div className="time-wallet-grid">
        <div className="time-wallet-main">
          <div className="time-clock">{formatClockDuration(remainingSeconds)}</div>
          <p className="time-copy">
            <strong>{hours}h {minutes}m left</strong> on your travel wallet.
          </p>
          <div className="pill-row">
            <span className="pill strong">{purchasedPackName}</span>
            <span className={`pill ${lowTime ? "warning" : ""}`}>{lowTime ? "Low time" : "Ready to watch"}</span>
          </div>
        </div>

        <div className="time-wallet-side">
          <div className="wallet-stat">
            <span className="muted">Countdown timer</span>
            <strong>{countdownLabel}</strong>
          </div>
          <div className="wallet-stat">
            <span className="muted">Viewing wallet</span>
            <strong>{hours}h {minutes}m</strong>
          </div>
          <div className="progress neon">
            <span style={{ width: `${progress}%` }} />
          </div>
          {lowTime ? <p className="time-warning">⚠ Your viewing time is running low.</p> : <p className="muted">Access stops the moment the wallet hits zero.</p>}
        </div>
      </div>
    </section>
  );
}
