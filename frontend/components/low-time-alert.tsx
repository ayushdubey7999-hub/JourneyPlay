"use client";

type LowTimeAlertProps = {
  remainingSeconds: number;
  onTopUp: () => void;
};

export function LowTimeAlert({ remainingSeconds, onTopUp }: LowTimeAlertProps) {
  const minutes = Math.ceil(remainingSeconds / 60);

  if (remainingSeconds > 30 * 60) {
    return null;
  }

  return (
    <section className="section stack">
      <div className={`alert-card ${remainingSeconds <= 15 * 60 ? "danger" : ""}`}>
        <div>
          <span className="pill strong">Low Time Alert</span>
          <h3>{remainingSeconds <= 15 * 60 ? `⚠ Only ${minutes} minutes left.` : `⚠ Your viewing time is running low.`}</h3>
          <p className="muted">Top up before the wallet reaches zero to keep streaming uninterrupted.</p>
        </div>
        <button type="button" className="button primary" onClick={onTopUp}>
          Top-Up Time
        </button>
      </div>
    </section>
  );
}
