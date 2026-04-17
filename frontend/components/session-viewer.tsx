"use client";

import { useEffect, useMemo, useState } from "react";

import { formatDateTime, formatDurationUntil } from "@/lib/format";
import { apiClient } from "@/lib/api-client";
import { useAppState } from "@/components/app-state-provider";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { addWatchTime, selectWatchTime } from "@/lib/redux/slices/watchTimeSlice";

type Session = {
  id: string;
  userId: string;
  bookingId: string;
  contentLimit: number;
  contentUsed: number;
  startedAt: string;
  expiresAt: string;
  status: "active" | "expired" | "scheduled";
  topUpMinutes: number;
};

type ContentItem = {
  id: string;
  title: string;
  genre: string;
  type: string;
  duration: string;
  maturityRating: string;
  description: string;
};

type SessionViewerProps = {
  session: Session;
  content: ContentItem[];
  bookingReference: string;
};

export function SessionViewer({ session: initialSession, content, bookingReference }: SessionViewerProps) {
  const { authToken, refresh } = useAppState();
  const dispatch = useAppDispatch();
  const watchTime = useAppSelector(selectWatchTime);
  const [session, setSession] = useState(initialSession);
  const [now, setNow] = useState(Date.now());
  const [minutesToAdd, setMinutesToAdd] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const progress = useMemo(() => {
    if (session.contentLimit === 0) {
      return 0;
    }

    return Math.min(100, (session.contentUsed / session.contentLimit) * 100);
  }, [session.contentLimit, session.contentUsed]);

  const remainingLabel = formatDurationUntil(session.expiresAt);
  const expiresInMs = Math.max(0, new Date(session.expiresAt).getTime() - now);
  const status = expiresInMs === 0 && session.status === "active" ? "expired" : session.status;

  async function handleTopUp() {
    setIsSaving(true);
    setError(null);

    try {
      const payload = await apiClient.sessions.extend(session.id, minutesToAdd, {
        "x-auth-token": authToken ?? undefined
      });

      if (payload.session) {
        setSession(payload.session);
        dispatch(addWatchTime({ minutes: minutesToAdd, packName: `Session top-up +${minutesToAdd}m` }));
        refresh();
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to extend session");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="stack">
      <div className="session-hero">
        <div className={`status ${status}`}>{status}</div>
        <div className="timer">{remainingLabel}</div>
        <div className="wallet-strip">
          <span className="muted">Time wallet</span>
          <strong>{Math.floor(watchTime.remainingSeconds / 3600)}h {Math.floor((watchTime.remainingSeconds % 3600) / 60)}m</strong>
        </div>
        <p className="muted">
          Booking <strong>{bookingReference}</strong> is active until {formatDateTime(session.expiresAt)}.
        </p>
        <div className="progress" aria-label="session usage">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="split-actions">
          <label className="field" style={{ maxWidth: 160 }}>
            <span className="muted">Extend by</span>
            <select value={minutesToAdd} onChange={(event) => setMinutesToAdd(Number(event.target.value))}>
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={60}>60 min</option>
              <option value={120}>120 min</option>
            </select>
          </label>
          <button className="primary" type="button" onClick={handleTopUp} disabled={isSaving || status === "expired"}>
            {isSaving ? "Updating..." : "Top up session"}
          </button>
        </div>
        {error ? <p className="muted">{error}</p> : null}
      </div>

      <div className="player-frame">
        <div>
          <div className="pill">Now playing</div>
          <h3>{content[0]?.title ?? "Curated content"}</h3>
          <p className="muted">{content[0]?.description ?? "Select from the catalog below to start streaming."}</p>
        </div>
      </div>

      <div className="catalog-grid">
        {content.map((item) => (
          <article key={item.id} className="catalog-card">
            <strong>{item.title}</strong>
            <p className="muted">
              {item.genre} · {item.type} · {item.duration}
            </p>
            <small>{item.maturityRating}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
