"use client";

import { formatClockDuration } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { addWatchTime, selectWatchTime } from "@/lib/redux/slices/watchTimeSlice";

type TimeWalletPanelProps = {
  compact?: boolean;
};

export function TimeWalletPanel({ compact = false }: TimeWalletPanelProps) {
  const dispatch = useAppDispatch();
  const watchTime = useAppSelector(selectWatchTime);
  const lowTime = watchTime.remainingSeconds <= watchTime.lowTimeThresholdSeconds;

  return (
    <section className={`card stack ${compact ? "wallet-compact" : "wallet-panel"}`}>
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Time Wallet</span>
          <h2 className="section-title">{formatClockDuration(watchTime.remainingSeconds)}</h2>
        </div>
        <span className={`pill ${lowTime ? "warning" : "strong"}`}>{watchTime.purchasedPackName}</span>
      </div>
      <p className="section-note">
        Viewing time is shared across the app and decreases while playback is active. When it hits zero, access stops.
      </p>
      <div className="split-actions">
        <button className="button secondary" type="button" onClick={() => dispatch(addWatchTime({ minutes: 60, packName: "1 Hour Pack" }))}>
          Add 1 Hour
        </button>
        <button className="button primary" type="button" onClick={() => dispatch(addWatchTime({ minutes: 120, packName: "2 Hour Pack" }))}>
          Add 2 Hours
        </button>
      </div>
    </section>
  );
}
