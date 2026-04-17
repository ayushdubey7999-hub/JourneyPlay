"use client";

import { useAppSelector } from "@/lib/hooks";
import {
  selectAnalyticsData,
  selectGenreBreakdown,
  selectLanguageBreakdown,
  selectDeviceBreakdown,
  selectPeakHours
} from "@/lib/redux/slices/analyticsSlice";
import { formatCurrency } from "@/lib/format";

export function AnalyticsDashboard() {
  const analyticsData = useAppSelector(selectAnalyticsData);
  const genreBreakdown = useAppSelector(selectGenreBreakdown);
  const languageBreakdown = useAppSelector(selectLanguageBreakdown);
  const deviceBreakdown = useAppSelector(selectDeviceBreakdown);
  const peakHours = useAppSelector(selectPeakHours);

  const totalGenre = Object.values(genreBreakdown).reduce((a, b) => a + b, 0);
  const totalLanguage = Object.values(languageBreakdown).reduce((a, b) => a + b, 0);
  const totalDevice = Object.values(deviceBreakdown).reduce((a, b) => a + b, 0);

  return (
    <section className="section stack">
      <div className="section-heading">
        <div>
          <span className="eyebrow accent">📊 Analytics Dashboard</span>
          <h2 className="section-title">Real-time platform metrics</h2>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <article className="kpi-card">
          <div className="kpi-icon">👥</div>
          <div className="kpi-content">
            <strong>{analyticsData.totalActiveUsers.toLocaleString()}</strong>
            <span className="muted">Active Users</span>
          </div>
          <span className="kpi-trend">+12.5% today</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-icon">🎬</div>
          <div className="kpi-content">
            <strong>{analyticsData.totalSessionsStarted.toLocaleString()}</strong>
            <span className="muted">Sessions Started</span>
          </div>
          <span className="kpi-trend">+8.3% this week</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-icon">⏱️</div>
          <div className="kpi-content">
            <strong>{analyticsData.avgWatchTimeMinutes} min</strong>
            <span className="muted">Avg Watch Time</span>
          </div>
          <span className="kpi-trend">+2.1 min avg</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-icon">💰</div>
          <div className="kpi-content">
            <strong>{formatCurrency(Math.round(analyticsData.totalRevenue / 1000) * 1000)}</strong>
            <span className="muted">Total Revenue</span>
          </div>
          <span className="kpi-trend">+15.7% month</span>
        </article>
      </div>

      {/* Top Metrics Row */}
      <div className="grid-3">
        <article className="metric-card">
          <h4>Top-Up Conversion Rate</h4>
          <div className="metric-value">{analyticsData.conversionRateTopups}%</div>
          <div className="metric-bar">
            <div
              className="metric-bar-fill"
              style={{ width: `${analyticsData.conversionRateTopups}%` }}
            ></div>
          </div>
          <span className="metric-label">Users upgrading watch hours</span>
        </article>

        <article className="metric-card">
          <h4>Avg Session Duration</h4>
          <div className="metric-value">{analyticsData.avgSessionDuration} min</div>
          <div className="metric-sparkline">📈</div>
          <span className="metric-label">Per user per session</span>
        </article>

        <article className="metric-card">
          <h4>Revenue Today</h4>
          <div className="metric-value">{formatCurrency(45000)}</div>
          <div className="metric-badge">💎</div>
          <span className="metric-label">From all sources</span>
        </article>
      </div>

      {/* Chart Section */}
      <div className="grid-2">
        {/* Genre Breakdown Pie Chart */}
        <article className="chart-card panel">
          <h4>📺 Genre Popularity</h4>
          <div className="chart-container">
            <div className="pie-chart">
              {Object.entries(genreBreakdown).map(([genre, count], index) => {
                const colors = [
                  "#8b5cf6",
                  "#c084fc",
                  "#67e8f9",
                  "#fbbf24",
                  "#f87171",
                  "#34d399",
                  "#60a5fa"
                ];
                return (
                  <div
                    key={genre}
                    className="pie-slice"
                    style={{
                      "--slice-percentage": `${(count / totalGenre) * 100}`,
                      "--slice-color": colors[index % colors.length]
                    } as React.CSSProperties & { "--slice-percentage": string; "--slice-color": string }}
                    title={`${genre}: ${count}`}
                  ></div>
                );
              })}
            </div>
          </div>
          <div className="chart-legend">
            {Object.entries(genreBreakdown).map(([genre, count]) => (
              <div key={genre} className="legend-item">
                <span className="legend-label">{genre}</span>
                <span className="legend-value">{count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </article>

        {/* Language Distribution */}
        <article className="chart-card panel">
          <h4>🗣️ Language Distribution</h4>
          <div className="chart-bars">
            {Object.entries(languageBreakdown).map(([lang, count]) => (
              <div key={lang} className="bar-item">
                <div className="bar-label">{lang}</div>
                <div className="bar-container">
                  <div
                    className="bar-fill"
                    style={{ width: `${(count / totalLanguage) * 100}%` }}
                  ></div>
                </div>
                <div className="bar-value">{count.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* Device & Peak Hours Row */}
      <div className="grid-2">
        {/* Device Breakdown */}
        <article className="chart-card panel">
          <h4>📱 Device Usage</h4>
          <div className="chart-bars">
            {Object.entries(deviceBreakdown).map(([device, count]) => (
              <div key={device} className="bar-item">
                <div className="bar-label">{device}</div>
                <div className="bar-container">
                  <div className="bar-fill" style={{ width: `${(count / totalDevice) * 100}%` }}></div>
                </div>
                <div className="bar-value">{((count / totalDevice) * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </article>

        {/* Peak Hours Heatmap */}
        <article className="chart-card panel">
          <h4>🔥 Peak Viewing Hours</h4>
          <div className="heatmap-grid">
            {Object.entries(peakHours).map(([hour, views]) => {
              const maxViews = Math.max(...Object.values(peakHours));
              const intensity = views / maxViews;
              return (
                <div
                  key={hour}
                  className="heatmap-cell"
                  style={{
                    backgroundColor: `rgba(139, 92, 246, ${intensity})`
                  }}
                  title={`${hour}: ${views} views`}
                >
                  <span className="heatmap-label">{hour}</span>
                  <span className="heatmap-value">{views}</span>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* Daily Metrics Line Chart */}
      <article className="chart-card panel stack">
        <h4>📈 Daily Metrics (Last 7 Days)</h4>
        <div className="daily-chart">
          <div className="chart-header">
            <span>Sessions</span>
            <span>Active Users</span>
            <span>Avg Watch Time</span>
            <span>Revenue</span>
          </div>
          {analyticsData.dailyMetrics.map((metric) => (
            <div key={metric.date} className="chart-row">
              <div className="row-date">{metric.date.split("-").slice(1).join("/")}</div>
              <div className="row-value">{metric.sessionsStarted.toLocaleString()}</div>
              <div className="row-value">{metric.activeUsers.toLocaleString()}</div>
              <div className="row-value">{metric.avgWatchTime}m</div>
              <div className="row-value">{formatCurrency(metric.revenue)}</div>
            </div>
          ))}
        </div>
      </article>

      {/* Top Content */}
      <article className="chart-card panel stack">
        <h4>🎥 Top Content</h4>
        <div className="top-content-list">
          {analyticsData.topContent.map((item, index) => (
            <div key={item.id} className="content-rank">
              <span className="rank-badge">#{index + 1}</span>
              <span className="rank-title">{item.title}</span>
              <span className="rank-views">{item.views.toLocaleString()} views</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
