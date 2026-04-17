"use client";

import { useMemo, useState } from "react";

import { formatCurrency, formatDateTime } from "@/lib/format";

type PartnerView = {
  id: string;
  name: string;
  status: string;
  offeringCount: number;
  commissionRate: number;
};

type BookingView = {
  id: string;
  offeringId?: string;
  bookingReference: string;
  travelDate: string;
  total: number;
  createdAt: string;
};

type SessionView = {
  id: string;
  bookingId?: string;
  status: string;
  startedAt: string;
  expiresAt: string;
};

type OfferingView = {
  id: string;
  partnerId: string;
  title: string;
  travelMode: string;
  origin: string;
  destination: string;
};

type ContentView = {
  id: string;
  title: string;
  genre: string;
  partnerId: string;
};

type AdminCenterProps = {
  analytics: {
    totalBookings: number;
    totalRevenue: number;
    partnerCount: number;
    activeSessions: number;
    travelerCount?: number;
  };
  partners: PartnerView[];
  bookings: BookingView[];
  sessions: SessionView[];
  activeSessions: SessionView[];
  offerings: OfferingView[];
  content: ContentView[];
};

type ViewKey = "overview" | "partners" | "bookings" | "sessions";

function downloadFile(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AdminCenter({ analytics, partners, bookings, sessions, activeSessions, offerings, content }: AdminCenterProps) {
  const [view, setView] = useState<ViewKey>("overview");
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredPartners = useMemo(
    () =>
      partners.filter((partner) => {
        if (!normalizedQuery) {
          return true;
        }

        return [partner.name, partner.status, String(partner.offeringCount), String(partner.commissionRate)].join(" ").toLowerCase().includes(normalizedQuery);
      }),
    [normalizedQuery, partners]
  );

  const filteredBookings = useMemo(
    () =>
      bookings.filter((booking) => {
        if (!normalizedQuery) {
          return true;
        }

        return [booking.bookingReference, booking.travelDate, String(booking.total)].join(" ").toLowerCase().includes(normalizedQuery);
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

  const offeringsById = useMemo(() => new Map(offerings.map((offering) => [offering.id, offering])), [offerings]);

  const bookingsByOffering = useMemo(() => {
    const map = new Map<string, { bookings: number; revenue: number }>();

    bookings.forEach((booking) => {
      if (!booking.offeringId) {
        return;
      }

      const current = map.get(booking.offeringId) ?? { bookings: 0, revenue: 0 };
      map.set(booking.offeringId, {
        bookings: current.bookings + 1,
        revenue: current.revenue + booking.total
      });
    });

    return map;
  }, [bookings]);

  const bookingsByPartner = useMemo(() => {
    const map = new Map<string, { bookings: number; revenue: number }>();

    bookings.forEach((booking) => {
      const offering = booking.offeringId ? offeringsById.get(booking.offeringId) : undefined;
      if (!offering) {
        return;
      }

      const current = map.get(offering.partnerId) ?? { bookings: 0, revenue: 0 };
      map.set(offering.partnerId, {
        bookings: current.bookings + 1,
        revenue: current.revenue + booking.total
      });
    });

    return map;
  }, [bookings, offeringsById]);

  const partnerPerformance = useMemo(
    () =>
      partners
        .map((partner) => {
          const metrics = bookingsByPartner.get(partner.id) ?? { bookings: 0, revenue: 0 };
          return {
            id: partner.id,
            name: partner.name,
            status: partner.status,
            offerings: partner.offeringCount,
            bookings: metrics.bookings,
            revenue: metrics.revenue,
            commissionRate: partner.commissionRate
          };
        })
        .sort((a, b) => b.revenue - a.revenue),
    [bookingsByPartner, partners]
  );

  const routeAnalytics = useMemo(
    () =>
      offerings
        .map((offering) => {
          const routeMetrics = bookingsByOffering.get(offering.id) ?? { bookings: 0, revenue: 0 };
          return {
            id: offering.id,
            route: `${offering.origin} -> ${offering.destination}`,
            mode: offering.travelMode,
            bookings: routeMetrics.bookings,
            revenue: routeMetrics.revenue
          };
        })
        .sort((a, b) => {
          if (b.bookings !== a.bookings) {
            return b.bookings - a.bookings;
          }

          return b.revenue - a.revenue;
        })
        .slice(0, 8),
    [bookingsByOffering, offerings]
  );

  const topShows = useMemo(() => {
    const topItems = content.slice(0, 6);
    return topItems.map((item) => {
      const partnerMetrics = bookingsByPartner.get(item.partnerId) ?? { bookings: 0, revenue: 0 };
      return {
        id: item.id,
        title: item.title,
        streams: Math.max(1, partnerMetrics.bookings),
        revenue: partnerMetrics.revenue
      };
    });
  }, [bookingsByPartner, content]);

  const genreChart = useMemo(() => {
    const genreMap = new Map<string, number>();

    content.forEach((item) => {
      genreMap.set(item.genre, (genreMap.get(item.genre) ?? 0) + 1);
    });

    return [...genreMap.entries()]
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [content]);

  const revenueTrend = useMemo(() => {
    const revenueByMonth = new Map<string, number>();

    bookings.forEach((booking) => {
      const stamp = new Date(booking.createdAt);
      const bucket = Number.isNaN(stamp.getTime())
        ? "Unknown"
        : `${stamp.getFullYear()}-${String(stamp.getMonth() + 1).padStart(2, "0")}`;
      revenueByMonth.set(bucket, (revenueByMonth.get(bucket) ?? 0) + booking.total);
    });

    return [...revenueByMonth.entries()]
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [bookings]);

  const totalWatchHours = useMemo(
    () =>
      sessions.reduce((sum, session) => {
        const start = new Date(session.startedAt).getTime();
        const end = new Date(session.expiresAt).getTime();
        if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
          return sum;
        }

        return sum + (end - start) / 3_600_000;
      }, 0),
    [sessions]
  );

  const kpiCards = [
    { label: "Users", value: analytics.travelerCount ?? 0 },
    { label: "Streams", value: sessions.length },
    { label: "Watch Hours", value: totalWatchHours.toFixed(1) },
    { label: "Revenue", value: formatCurrency(analytics.totalRevenue) }
  ];

  const reportsCsv = useMemo(() => {
    const rows = [
      ["Type", "Name", "Metric A", "Metric B", "Metric C"],
      ...partnerPerformance.map((partner) => ["Partner", partner.name, String(partner.offerings), String(partner.bookings), String(partner.revenue)]),
      ...routeAnalytics.map((route) => ["Route", route.route, route.mode, String(route.bookings), String(route.revenue)])
    ];

    return rows.map((row) => row.map((column) => `"${column.replaceAll("\"", "\"\"")}"`).join(",")).join("\n");
  }, [partnerPerformance, routeAnalytics]);

  const summaryCards = [
    { label: "Bookings", value: analytics.totalBookings },
    { label: "Revenue", value: formatCurrency(analytics.totalRevenue) },
    { label: "Partners", value: analytics.partnerCount },
    { label: "Active sessions", value: analytics.activeSessions }
  ];
  const pendingPartners = partners.filter((partner) => partner.status !== "active").length;
  const recentBooking = bookings[0];
  const latestSession = sessions[0];
  const maxShowStreams = Math.max(...topShows.map((item) => item.streams), 1);
  const maxGenreCount = Math.max(...genreChart.map((item) => item.count), 1);
  const maxRevenueTrend = Math.max(...revenueTrend.map((item) => item.revenue), 1);

  return (
    <>
      <section className="section stack">
        <div className="section-heading">
          <div>
            <h1 className="section-title">Admin dashboard</h1>
            <p className="section-note">Platform-wide analytics, partner management, booking oversight, and session allocation are exposed here.</p>
          </div>
          <div className="search-summary">
            {summaryCards.map((card) => (
              <div key={card.label}>
                <strong>{card.value}</strong>
                <span className="muted">{card.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="form-shell explorer-shell stack">
          <div className="form-grid explorer-grid">
            <div className="field explorer-span-2">
              <label htmlFor="admin-query">Search</label>
              <input id="admin-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Partner, booking, session, amount" />
            </div>
            <div className="field">
              <label htmlFor="admin-view">View</label>
              <select id="admin-view" value={view} onChange={(event) => setView(event.target.value as ViewKey)}>
                <option value="overview">Overview</option>
                <option value="partners">Partners</option>
                <option value="bookings">Bookings</option>
                <option value="sessions">Sessions</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="admin-reset">Action</label>
              <button id="admin-reset" type="button" className="secondary" onClick={() => {
                setQuery("");
                setView("overview");
              }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section dashboard-grid">
        <div className="stack">
          {view === "overview" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Analytics dashboard</h2>
                  <p className="section-note">KPI cards, chart snapshots, partner analytics, route analytics, and export actions.</p>
                </div>
              </div>

              <div className="metric-grid">
                {kpiCards.map((card) => (
                  <article key={card.label} className="metric card">
                    <strong>{card.value}</strong>
                    <span className="muted">{card.label}</span>
                  </article>
                ))}
              </div>

              <div className="charts-grid">
                <article className="card stack">
                  <h3>Top Shows</h3>
                  <div className="mini-chart">
                    {topShows.map((show) => (
                      <div key={show.id} className="mini-chart-row">
                        <span>{show.title}</span>
                        <div className="mini-chart-track">
                          <span style={{ width: `${(show.streams / maxShowStreams) * 100}%` }} />
                        </div>
                        <strong>{show.streams}</strong>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="card stack">
                  <h3>Genre Chart</h3>
                  <div className="mini-chart">
                    {genreChart.map((genre) => (
                      <div key={genre.genre} className="mini-chart-row">
                        <span>{genre.genre}</span>
                        <div className="mini-chart-track">
                          <span style={{ width: `${(genre.count / maxGenreCount) * 100}%` }} />
                        </div>
                        <strong>{genre.count}</strong>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="card stack">
                  <h3>Revenue Trend</h3>
                  <div className="trend-grid">
                    {revenueTrend.map((point) => (
                      <div key={point.month} className="trend-bar">
                        <div className="trend-fill" style={{ height: `${(point.revenue / maxRevenueTrend) * 100}%` }} />
                        <small>{point.month}</small>
                      </div>
                    ))}
                  </div>
                </article>
              </div>

              <article className="card stack">
                <div className="section-heading">
                  <div>
                    <h3>Partner Analytics</h3>
                    <p className="section-note">Partner performance table.</p>
                  </div>
                </div>
                <div className="table-shell">
                  <table>
                    <thead>
                      <tr>
                        <th>Partner</th>
                        <th>Status</th>
                        <th>Offerings</th>
                        <th>Bookings</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerPerformance.map((partner) => (
                        <tr key={partner.id}>
                          <td>{partner.name}</td>
                          <td>{partner.status}</td>
                          <td>{partner.offerings}</td>
                          <td>{partner.bookings}</td>
                          <td>{formatCurrency(partner.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="card stack">
                <div className="section-heading">
                  <div>
                    <h3>Route Analytics</h3>
                    <p className="section-note">Top routes table.</p>
                  </div>
                </div>
                <div className="table-shell">
                  <table>
                    <thead>
                      <tr>
                        <th>Route</th>
                        <th>Mode</th>
                        <th>Bookings</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {routeAnalytics.map((route) => (
                        <tr key={route.id}>
                          <td>{route.route}</td>
                          <td>{route.mode}</td>
                          <td>{route.bookings}</td>
                          <td>{formatCurrency(route.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>

              <article className="card stack">
                <div className="section-heading">
                  <div>
                    <h3>Reports Section</h3>
                    <p className="section-note">Download CSV and Download PDF.</p>
                  </div>
                </div>
                <div className="split-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => downloadFile(`journeyplay-report-${Date.now()}.csv`, "text/csv;charset=utf-8", reportsCsv)}
                  >
                    Download CSV
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      const printWindow = window.open("", "_blank", "noopener,noreferrer");
                      if (!printWindow) {
                        return;
                      }

                      const html = `<!doctype html><html><head><title>JourneyPlay Report</title><style>body{font-family:Arial,sans-serif;padding:24px;}h1,h2{margin:0 0 12px;}table{border-collapse:collapse;width:100%;margin-bottom:20px;}th,td{border:1px solid #d0d7e2;padding:8px;text-align:left;}</style></head><body><h1>JourneyPlay Analytics Report</h1><h2>KPIs</h2><table><tbody>${kpiCards.map((kpi) => `<tr><th>${kpi.label}</th><td>${kpi.value}</td></tr>`).join("")}</tbody></table><h2>Top Routes</h2><table><thead><tr><th>Route</th><th>Mode</th><th>Bookings</th><th>Revenue</th></tr></thead><tbody>${routeAnalytics.map((route) => `<tr><td>${route.route}</td><td>${route.mode}</td><td>${route.bookings}</td><td>${formatCurrency(route.revenue)}</td></tr>`).join("")}</tbody></table></body></html>`;

                      printWindow.document.open();
                      printWindow.document.write(html);
                      printWindow.document.close();
                      printWindow.focus();
                      printWindow.print();
                    }}
                  >
                    Download PDF
                  </button>
                </div>
              </article>
            </>
          ) : null}

          {view === "partners" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Partner management</h2>
                  <p className="section-note">Inspect partner status and commission in a live filtered view.</p>
                </div>
              </div>
              {filteredPartners.length > 0 ? (
                <div className="grid-2">
                  {filteredPartners.map((partner) => (
                    <article key={partner.id} className="card stack">
                      <strong>{partner.name}</strong>
                      <div className="detail-list">
                        <div>
                          <span>Status</span>
                          <span>{partner.status}</span>
                        </div>
                        <div>
                          <span>Offerings</span>
                          <span>{partner.offeringCount}</span>
                        </div>
                        <div>
                          <span>Commission</span>
                          <span>{partner.commissionRate}%</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No partners matched the current filter.</div>
              )}
            </>
          ) : null}

          {view === "bookings" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Booking management</h2>
                  <p className="section-note">Recent reservations are visible for support, finance, and session allocation workflows.</p>
                </div>
              </div>
              {filteredBookings.length > 0 ? (
                <div className="grid-2">
                  {filteredBookings.map((booking) => (
                    <article key={booking.id} className="card stack">
                      <strong>{booking.bookingReference}</strong>
                      <div className="detail-list">
                        <div>
                          <span>Travel date</span>
                          <span>{booking.travelDate}</span>
                        </div>
                        <div>
                          <span>Total</span>
                          <span>{formatCurrency(booking.total)}</span>
                        </div>
                        <div>
                          <span>Created</span>
                          <span>{formatDateTime(booking.createdAt)}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No bookings matched the current filter.</div>
              )}
            </>
          ) : null}

          {view === "sessions" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2 className="section-title">Session allocation</h2>
                  <p className="section-note">The active session list is the basis for manual intervention and support triage.</p>
                </div>
              </div>
              <div className="grid-2">
                {activeSessions.map((session) => (
                  <article key={session.id} className="card stack">
                    <strong>{session.id}</strong>
                    <small>{formatDateTime(session.expiresAt)}</small>
                  </article>
                ))}
              </div>
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>Session</th>
                      <th>Status</th>
                      <th>Started</th>
                      <th>Expires</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.map((session) => (
                      <tr key={session.id}>
                        <td>{session.id}</td>
                        <td>{session.status}</td>
                        <td>{formatDateTime(session.startedAt)}</td>
                        <td>{formatDateTime(session.expiresAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>

        <aside className="form-shell stack explorer-preview">
          <div className="section-heading">
            <div>
              <h2 className="section-title">Action panel</h2>
              <p className="section-note">Keep support shortcuts close to the filtered view.</p>
            </div>
          </div>
          <div className="content-list">
            <div className="content-row">
              <div>
                <strong>Platform health</strong>
                <small>{analytics.activeSessions} active sessions and {analytics.partnerCount} partners online.</small>
              </div>
            </div>
            <div className="content-row">
              <div>
                <strong>Review queue</strong>
                <small>{pendingPartners} partners are currently pending activation.</small>
              </div>
            </div>
            <div className="content-row">
              <div>
                <strong>Latest activity</strong>
                <small>
                  {recentBooking ? `Newest booking: ${recentBooking.bookingReference}.` : "No bookings yet."} {latestSession ? `Latest session: ${latestSession.id}.` : ""}
                </small>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
