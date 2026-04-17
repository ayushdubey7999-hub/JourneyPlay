"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { formatCurrency } from "@/lib/format";
import type { ContentItem, Offering, Partner, TravelMode } from "@/lib/store";

type PartnerCenterProps = {
  partner: Partner;
  offerings: Offering[];
  content: ContentItem[];
};

type FilterKey = TravelMode | "all";

type ContentFilter = "all" | ContentItem["type"];

export function PartnerCenter({ partner, offerings, content }: PartnerCenterProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [contentFilter, setContentFilter] = useState<ContentFilter>("all");
  const [selectedOfferingId, setSelectedOfferingId] = useState(offerings[0]?.id ?? "");
  const [selectedContentId, setSelectedContentId] = useState(content[0]?.id ?? "");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredOfferings = useMemo(
    () =>
      offerings.filter((offering) => {
        const matchesQuery = !normalizedQuery || [offering.title, offering.origin, offering.destination, offering.bundleName].join(" ").toLowerCase().includes(normalizedQuery);
        const matchesFilter = filter === "all" || offering.travelMode === filter;
        return matchesQuery && matchesFilter;
      }),
    [filter, normalizedQuery, offerings]
  );

  const filteredContent = useMemo(
    () =>
      content.filter((item) => {
        const matchesQuery = !normalizedQuery || [item.title, item.genre, item.description, item.type].join(" ").toLowerCase().includes(normalizedQuery);
        const matchesFilter = contentFilter === "all" || item.type === contentFilter;
        return matchesQuery && matchesFilter;
      }),
    [content, contentFilter, normalizedQuery]
  );

  const selectedOffering = filteredOfferings.find((item) => item.id === selectedOfferingId) ?? filteredOfferings[0];
  const selectedContent = filteredContent.find((item) => item.id === selectedContentId) ?? filteredContent[0];
  const partnerSignals = [
    {
      label: "Owner",
      value: partner.ownerUserId
    },
    {
      label: "Offerings synced",
      value: `${offerings.length} live offerings`
    },
    {
      label: "Content synced",
      value: `${content.length} catalog items`
    }
  ];

  return (
    <>
      <section className="section page-grid">
        <div className="card stack">
          <span className="eyebrow">Partner dashboard</span>
          <h1 className="section-title">{partner.name}</h1>
          <p className="section-note">Manage travel offerings, OTT bundle settings, and payout preferences from one place.</p>

          <div className="detail-list">
            <div>
              <span>Status</span>
              <span>{partner.status}</span>
            </div>
            <div>
              <span>Offering count</span>
              <span>{offerings.length}</span>
            </div>
            <div>
              <span>Commission rate</span>
              <span>{partner.commissionRate}%</span>
            </div>
            <div>
              <span>Payout account</span>
              <span>{partner.payoutAccount}</span>
            </div>
          </div>
        </div>

        <aside className="form-shell stack">
          <h2 className="section-title">Partner snapshot</h2>
          <p className="section-note">This panel reflects current partner data and inventory synced from MongoDB.</p>
          {partnerSignals.map((signal) => (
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
            <h2 className="section-title">Partner studio</h2>
            <p className="section-note">Filter offerings and content without leaving the dashboard.</p>
          </div>
          <div className="search-summary">
            <div>
              <strong>{filteredOfferings.length}</strong>
              <span className="muted">offerings</span>
            </div>
            <div>
              <strong>{filteredContent.length}</strong>
              <span className="muted">content items</span>
            </div>
            <div>
              <strong>{formatCurrency(filteredOfferings.reduce((sum, item) => sum + item.price, 0))}</strong>
              <span className="muted">inventory value</span>
            </div>
          </div>
        </div>

        <div className="form-shell explorer-shell stack">
          <div className="form-grid explorer-grid">
            <div className="field explorer-span-2">
              <label htmlFor="partner-query">Search</label>
              <input id="partner-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Route, bundle, content title" />
            </div>
            <div className="field">
              <label htmlFor="partner-filter">Travel mode</label>
              <select id="partner-filter" value={filter} onChange={(event) => setFilter(event.target.value as FilterKey)}>
                <option value="all">All modes</option>
                <option value="train">Train</option>
                <option value="bus">Bus</option>
                <option value="hotel">Hotel</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="partner-content-filter">Content type</label>
              <select id="partner-content-filter" value={contentFilter} onChange={(event) => setContentFilter(event.target.value as ContentFilter)}>
                <option value="all">All types</option>
                <option value="movie">Movie</option>
                <option value="series">Series</option>
                <option value="sports">Sports</option>
                <option value="kids">Kids</option>
              </select>
            </div>
          </div>
          <div className="split-actions">
            <button type="button" className="secondary" onClick={() => {
              setQuery("");
              setFilter("all");
              setContentFilter("all");
            }}>
              Reset filters
            </button>
            <Link href="/api/partners" className="button primary">
              Open API
            </Link>
          </div>
        </div>
      </section>

      <section className="section dashboard-grid">
        <div className="stack">
          <div className="section-heading">
            <div>
              <h2 className="section-title">Travel offerings</h2>
              <p className="section-note">Select a route to preview revenue and bundle data.
              </p>
            </div>
          </div>

          {filteredOfferings.length > 0 ? (
            <div className="grid-2">
              {filteredOfferings.map((offering) => {
                const isSelected = offering.id === selectedOffering?.id;
                return (
                  <article
                    key={offering.id}
                    className={`card stack travel-card ${isSelected ? "selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedOfferingId(offering.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedOfferingId(offering.id);
                      }
                    }}
                  >
                    <div className="card-topline">
                      <div className="pill">{offering.travelMode}</div>
                      <span className="muted">{offering.availableSeats} seats</span>
                    </div>
                    <strong>{offering.title}</strong>
                    <p className="muted">
                      {offering.origin} → {offering.destination}
                    </p>
                    <div className="detail-list">
                      <div>
                        <span>Price</span>
                        <span>{formatCurrency(offering.price)}</span>
                      </div>
                      <div>
                        <span>OTT hours</span>
                        <span>{offering.includesOttHours}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">No offerings matched the current filters.</div>
          )}
        </div>

        <aside className="form-shell stack explorer-preview">
          <div className="section-heading">
            <div>
              <h2 className="section-title">Selected offering</h2>
              <p className="section-note">A live preview keeps the route details visible while you browse.</p>
            </div>
          </div>
          {selectedOffering ? (
            <div className="preview-card">
              <div className="pill">{selectedOffering.bundleName}</div>
              <h3>{selectedOffering.title}</h3>
              <div className="detail-list">
                <div>
                  <span>Departure</span>
                  <span>{selectedOffering.departure}</span>
                </div>
                <div>
                  <span>Price</span>
                  <span>{formatCurrency(selectedOffering.price)}</span>
                </div>
                <div>
                  <span>Includes OTT</span>
                  <span>{selectedOffering.includesOttHours} hours</span>
                </div>
              </div>
              <div className="split-actions">
                <Link href={`/travel/${selectedOffering.id}`} className="button primary">
                  Open trip
                </Link>
              </div>
            </div>
          ) : null}

          <div className="section-heading">
            <div>
              <h2 className="section-title">Content bundle</h2>
              <p className="section-note">Pick a title to preview the partner-managed catalog.
              </p>
            </div>
          </div>
          {filteredContent.length > 0 ? (
            <div className="grid-2">
              {filteredContent.map((item) => {
                const isSelected = item.id === selectedContent?.id;
                return (
                  <article
                    key={item.id}
                    className={`card stack travel-card ${isSelected ? "selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedContentId(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedContentId(item.id);
                      }
                    }}
                  >
                    <div className="card-topline">
                      <div className="pill">{item.type}</div>
                      <span className="muted">{item.duration}</span>
                    </div>
                    <strong>{item.title}</strong>
                    <p className="muted">{item.genre}</p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">No content matched the current filters.</div>
          )}

          {selectedContent ? (
            <div className="preview-card">
              <div className="pill">{selectedContent.type}</div>
              <h3>{selectedContent.title}</h3>
              <p className="muted">{selectedContent.description}</p>
            </div>
          ) : null}
        </aside>
      </section>
    </>
  );
}
