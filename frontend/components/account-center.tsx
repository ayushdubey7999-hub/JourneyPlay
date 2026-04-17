"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { formatCurrency, formatDateTime, formatPercent } from "@/lib/format";

type BookingView = {
  id: string;
  bookingReference: string;
  travelDate: string;
  total: number;
  sessionId?: string;
  offeringTitle: string;
  offeringId: string;
};

type SessionView = {
  id: string;
  status: "active" | "expired" | "scheduled";
  startedAt: string;
  expiresAt: string;
  contentLimit: number;
  contentUsed: number;
};

type AccountCenterProps = {
  user: {
    name: string;
    email: string;
    role: string;
    avatar: string;
  };
  bookings: BookingView[];
  sessions: SessionView[];
};

type TabKey = "bookings" | "sessions";

export function AccountCenter({ user, bookings, sessions }: AccountCenterProps) {
  const [tab, setTab] = useState<TabKey>("bookings");
  const [query, setQuery] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState(bookings[0]?.id ?? "");
  const [selectedSessionId, setSelectedSessionId] = useState(sessions[0]?.id ?? "");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredBookings = useMemo(
    () =>
      bookings.filter((booking) => {
        if (!normalizedQuery) {
          return true;
        }

        return [booking.bookingReference, booking.offeringTitle, booking.travelDate, booking.sessionId ?? ""].join(" ").toLowerCase().includes(normalizedQuery);
      }),
    [bookings, normalizedQuery]
  );

  const filteredSessions = useMemo(
    () =>
      sessions.filter((session) => {
        if (!normalizedQuery) {
          return true;
        }

        return [session.id, session.status, session.startedAt, session.expiresAt].join(" ").toLowerCase().includes(normalizedQuery);
      }),
    [normalizedQuery, sessions]
  );

  const selectedBooking = filteredBookings.find((booking) => booking.id === selectedBookingId) ?? filteredBookings[0];
  const selectedSession = filteredSessions.find((session) => session.id === selectedSessionId) ?? filteredSessions[0];
  const bookingUsage = selectedSession && selectedSession.contentLimit > 0 ? formatPercent((selectedSession.contentUsed / selectedSession.contentLimit) * 100) : "0%";
  const activeSessions = sessions.filter((session) => session.status === "active").length;
  const profileSignals = [
    {
      label: "Security",
      value: `${user.role} account context is active for this session.`
    },
    {
      label: "Preferences",
      value: `${bookings.length} bookings and ${sessions.length} OTT sessions are currently linked to this profile.`
    },
    {
      label: "Live status",
      value: `${activeSessions} sessions are active right now.`
    }
  ];

  return (
    <>
      <section className="section page-grid">
        <div className="card stack">
          <span className="eyebrow">Traveler account</span>
          <h1 className="section-title">{user.name}</h1>
          <p className="section-note">Manage your profile, review bookings, and jump into active OTT sessions.</p>
          <div className="detail-list">
            <div>
              <span>Email</span>
              <span>{user.email}</span>
            </div>
            <div>
              <span>Role</span>
              <span>{user.role}</span>
            </div>
            <div>
              <span>Avatar</span>
              <span>{user.avatar}</span>
            </div>
          </div>
        </div>

        <aside className="form-shell stack">
          <h2 className="section-title">Profile settings</h2>
          <p className="section-note">Profile summary is generated from your current account data and updates as records change.</p>
          {profileSignals.map((signal) => (
            <div key={signal.label} className="content-row">
              <div>
                <strong>{signal.label}</strong>
                <small>{signal.value}</small>
              </div>
            </div>
          ))}
        </aside>
      </section>

      <section className="section stack">
        <div className="section-heading">
          <div>
            <h2 className="section-title">Account explorer</h2>
            <p className="section-note">Filter your booking and session history, then drill into one record at a time.</p>
          </div>
          <div className="search-summary">
            <div>
              <strong>{bookings.length}</strong>
              <span className="muted">bookings</span>
            </div>
            <div>
              <strong>{sessions.length}</strong>
              <span className="muted">sessions</span>
            </div>
            <div>
              <strong>{tab === "bookings" ? filteredBookings.length : filteredSessions.length}</strong>
              <span className="muted">visible</span>
            </div>
          </div>
        </div>

        <div className="form-shell explorer-shell stack">
          <div className="form-grid explorer-grid">
            <div className="field explorer-span-2">
              <label htmlFor="account-query">Search</label>
              <input id="account-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Reference, trip, date, session" />
            </div>
            <div className="field">
              <label htmlFor="account-tab">View</label>
              <select id="account-tab" value={tab} onChange={(event) => setTab(event.target.value as TabKey)}>
                <option value="bookings">Bookings</option>
                <option value="sessions">Sessions</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="account-reset">Action</label>
              <button
                id="account-reset"
                type="button"
                className="secondary"
                onClick={() => {
                  setQuery("");
                  setTab("bookings");
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section account-layout">
        <div className="stack">
          {tab === "bookings" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Booking history</h2>
                  <p className="section-note">Select a booking to preview the linked session and route metadata.</p>
                </div>
              </div>

              {filteredBookings.length > 0 ? (
                <div className="grid-2">
                  {filteredBookings.map((booking) => {
                    const isSelected = booking.id === selectedBooking?.id;
                    return (
                      <article
                        key={booking.id}
                        className={`card stack travel-card ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedBookingId(booking.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedBookingId(booking.id);
                          }
                        }}
                      >
                        <div className="card-topline">
                          <strong>{booking.bookingReference}</strong>
                          <span className="muted">{booking.travelDate}</span>
                        </div>
                        <p className="muted">{booking.offeringTitle}</p>
                        <div className="detail-list">
                          <div>
                            <span>Total</span>
                            <span>{formatCurrency(booking.total)}</span>
                          </div>
                          <div>
                            <span>Session</span>
                            <span>{booking.sessionId ?? "Not allocated"}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">No bookings matched the current filter.</div>
              )}
            </>
          ) : (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Session history</h2>
                  <p className="section-note">Review active and expired OTT access from the same account surface.</p>
                </div>
              </div>

              {filteredSessions.length > 0 ? (
                <div className="grid-2">
                  {filteredSessions.map((session) => {
                    const isSelected = session.id === selectedSession?.id;
                    return (
                      <article
                        key={session.id}
                        className={`card stack travel-card ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedSessionId(session.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedSessionId(session.id);
                          }
                        }}
                      >
                        <div className="card-topline">
                          <div className={`status ${session.status}`}>{session.status}</div>
                          <span className="muted">{session.id}</span>
                        </div>
                        <div className="detail-list">
                          <div>
                            <span>Started</span>
                            <span>{formatDateTime(session.startedAt)}</span>
                          </div>
                          <div>
                            <span>Expires</span>
                            <span>{formatDateTime(session.expiresAt)}</span>
                          </div>
                          <div>
                            <span>Usage</span>
                            <span>
                              {session.contentUsed}/{session.contentLimit} ({formatPercent((session.contentUsed / session.contentLimit) * 100)})
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">No sessions matched the current filter.</div>
              )}
            </>
          )}
        </div>

        <aside className="form-shell stack explorer-preview">
          {tab === "bookings" && selectedBooking ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Booking preview</h2>
                  <p className="section-note">This detail pane updates as you select a booking.</p>
                </div>
              </div>
              <div className="preview-card">
                <div className="pill">{selectedBooking.bookingReference}</div>
                <h3>{selectedBooking.offeringTitle}</h3>
                <div className="detail-list">
                  <div>
                    <span>Travel date</span>
                    <span>{selectedBooking.travelDate}</span>
                  </div>
                  <div>
                    <span>Total</span>
                    <span>{formatCurrency(selectedBooking.total)}</span>
                  </div>
                  <div>
                    <span>Session</span>
                    <span>{selectedBooking.sessionId ?? "Not allocated"}</span>
                  </div>
                </div>
              </div>
              <div className="split-actions">
                <Link href={`/travel/${selectedBooking.offeringId}`} className="button primary">
                  Reopen trip
                </Link>
                {selectedBooking.sessionId ? (
                  <Link href={`/session/${selectedBooking.sessionId}`} className="button secondary">
                    Open session
                  </Link>
                ) : null}
              </div>
            </>
          ) : null}

          {tab === "sessions" && selectedSession ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Session preview</h2>
                  <p className="section-note">See how much content access is left and where the session expires.</p>
                </div>
              </div>
              <div className="preview-card">
                <div className={`status ${selectedSession.status}`}>{selectedSession.status}</div>
                <h3>{selectedSession.id}</h3>
                <div className="detail-list">
                  <div>
                    <span>Started</span>
                    <span>{formatDateTime(selectedSession.startedAt)}</span>
                  </div>
                  <div>
                    <span>Expires</span>
                    <span>{formatDateTime(selectedSession.expiresAt)}</span>
                  </div>
                  <div>
                    <span>Usage</span>
                    <span>{bookingUsage}</span>
                  </div>
                </div>
              </div>
              <div className="split-actions">
                <Link href={`/session/${selectedSession.id}`} className="button primary">
                  Open viewer
                </Link>
              </div>
            </>
          ) : null}
        </aside>
      </section>
    </>
  );
}
