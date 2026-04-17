"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { formatCurrency } from "@/lib/format";
import { apiClient } from "@/lib/api-client";
import { useAppState } from "@/components/app-state-provider";
import { BundleBookingSummary } from "@/components/bundle-booking-summary";
import { JourneyDurationIndicator } from "@/components/journey-duration-indicator";
import { LanguageFilter } from "@/components/language-filter";
import { OttContentPreview } from "@/components/ott-content-preview";
import { OttPackSelector } from "@/components/ott-pack-selector";
import type { Offering, TravelMode } from "@/lib/store";

type SortKey = "recommended" | "price-asc" | "price-desc" | "rating-desc" | "seats-desc";

type TravelExplorerProps = {
  offerings: Offering[];
  initialQuery: string;
  initialMode: TravelMode | "";
};

function matchesQuery(offering: Offering, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [offering.title, offering.origin, offering.destination, offering.bundleName, offering.tags.join(" ")]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.trim().toLowerCase());
}

function matchesMode(offering: Offering, mode: TravelMode | "") {
  return !mode || offering.travelMode === mode;
}

function sortOfferings(offerings: Offering[], sortKey: SortKey) {
  const sorted = [...offerings];

  switch (sortKey) {
    case "price-asc":
      return sorted.sort((left, right) => left.price - right.price);
    case "price-desc":
      return sorted.sort((left, right) => right.price - left.price);
    case "rating-desc":
      return sorted.sort((left, right) => right.rating - left.rating);
    case "seats-desc":
      return sorted.sort((left, right) => right.availableSeats - left.availableSeats);
    default:
      return sorted.sort((left, right) => right.rating - left.rating || left.price - right.price);
  }
}

export function TravelExplorer({ offerings, initialQuery, initialMode }: TravelExplorerProps) {
  const { revision } = useAppState();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [remoteOfferings, setRemoteOfferings] = useState<Offering[]>(offerings);
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<TravelMode | "">(initialMode);
  const [sortKey, setSortKey] = useState<SortKey>("recommended");
  const [selectedId, setSelectedId] = useState(offerings[0]?.id ?? "");
  const [bookingComplete, setBookingComplete] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const currentQuery = params.get("q") ?? "";
    const currentMode = (params.get("mode") ?? "") as TravelMode | "";

    if (currentQuery === query.trim() && currentMode === mode) {
      return;
    }

    if (query.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }

    if (mode) {
      params.set("mode", mode);
    } else {
      params.delete("mode");
    }

    startTransition(() => {
      router.replace((params.toString() ? `${pathname}?${params.toString()}` : pathname) as never, { scroll: false });
    });
  }, [mode, pathname, query, router, searchParams, startTransition]);

  useEffect(() => {
    let isCancelled = false;

    async function loadOfferings() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await apiClient.offerings.list({
          q: query.trim() || undefined,
          mode,
          page: 1,
          pageSize: 100
        });

        if (!isCancelled) {
          setRemoteOfferings(response.offerings);
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(error instanceof Error ? error.message : "Unable to load offerings");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadOfferings();

    return () => {
      isCancelled = true;
    };
  }, [mode, query, reloadCount, revision]);

  const filteredOfferings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = remoteOfferings.filter((offering) => matchesQuery(offering, normalizedQuery) && matchesMode(offering, mode));
    return sortOfferings(filtered, sortKey);
  }, [mode, query, remoteOfferings, sortKey]);

  useEffect(() => {
    if (!selectedId || !filteredOfferings.some((offering) => offering.id === selectedId)) {
      setSelectedId(filteredOfferings[0]?.id ?? "");
    }
  }, [filteredOfferings, selectedId]);

  const selectedOffering = filteredOfferings.find((offering) => offering.id === selectedId) ?? filteredOfferings[0];
  const averagePrice = filteredOfferings.length > 0 ? filteredOfferings.reduce((sum, offering) => sum + offering.price, 0) / filteredOfferings.length : 0;
  const totalSeats = filteredOfferings.reduce((sum, offering) => sum + offering.availableSeats, 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 space-y-8">
      {/* Hero Section */}
      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">🚀 Book Travel + Entertainment</span>
            <h1 className="section-title">Travel explorer with OTT bundle</h1>
            <p className="section-note">Choose your journey, select an entertainment pack, and book together as one experience. One ticket, endless entertainment.</p>
          </div>
          <div className="search-summary">
            <div>
              <strong>{filteredOfferings.length}</strong>
              <span className="muted">journeys</span>
            </div>
            <div>
              <strong>{formatCurrency(Math.round(averagePrice))}</strong>
              <span className="muted">avg price</span>
            </div>
            <div>
              <strong>{totalSeats}</strong>
              <span className="muted">seats left</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Section */}
        <div className="form-shell explorer-shell stack">
          <div className="form-grid explorer-grid">
            <div className="field explorer-span-2">
              <label htmlFor="q">Search journeys</label>
              <input id="q" name="q" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="From city, to city, or route name" />
            </div>
            <div className="field">
              <label htmlFor="mode">Travel type</label>
              <select id="mode" name="mode" value={mode} onChange={(event) => setMode(event.target.value as TravelMode | "")}>
                <option value="">All modes</option>
                <option value="train">Train</option>
                <option value="bus">Bus</option>
                <option value="hotel">Hotel</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" name="sort" value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)}>
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating-desc">Rating</option>
                <option value="seats-desc">Seats left</option>
              </select>
            </div>
          </div>

          <div className="split-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setQuery("");
                setMode("");
                setSortKey("recommended");
              }}
            >
              Reset filters
            </button>
            <button type="button" className="button secondary" onClick={() => setReloadCount((value) => value + 1)}>
              Reload data
            </button>
            <span className="pill">{isPending ? "Syncing URL" : isLoading ? "Loading" : "Live updates enabled"}</span>
          </div>
          {loadError ? <div className="empty-state">{loadError}</div> : null}
        </div>
      </section>

      {/* Main Content Area */}
      <section className="travel-layout">
        <div className="stack">
          {/* Journey Duration Indicator */}
          <JourneyDurationIndicator offering={selectedOffering} />

          {/* Search Results */}
          <section className="section">
            <div className="section-heading compact">
              <div>
                <span className="eyebrow accent">🎫 Available Journeys</span>
                <h2 className="section-title">Select your travel route</h2>
              </div>
              <p className="section-note">Click a card to see it in the live preview panel on the right</p>
            </div>

            {filteredOfferings.length > 0 ? (
              <div className="grid-2">
                {filteredOfferings.map((offering) => {
                  const isSelected = offering.id === selectedOffering?.id;
                  return (
                    <article
                      key={offering.id}
                      className={`card travel-card ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedId(offering.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedId(offering.id);
                        }
                      }}
                    >
                      <div className="card-topline">
                        <div className="pill">{offering.travelMode}</div>
                        <span className="muted">{offering.rating.toFixed(1)} rating</span>
                      </div>
                      <h3>{offering.title}</h3>
                      <p className="muted">
                        {offering.origin} → {offering.destination}
                      </p>
                      <div className="detail-list">
                        <div>
                          <span>Departure</span>
                          <span>{offering.departure}</span>
                        </div>
                        <div>
                          <span>Duration</span>
                          <span>{offering.duration}</span>
                        </div>
                        <div>
                          <span>Price</span>
                          <span>{formatCurrency(offering.price)}</span>
                        </div>
                        <div>
                          <span>Seats left</span>
                          <span>{offering.availableSeats}</span>
                        </div>
                      </div>
                      <div className="tag-row">
                        {offering.tags.map((tag) => (
                          <span key={tag} className="pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">No journeys matched the current filters. Try adjusting your search.</div>
            )}
          </section>

          {/* OTT Pack Selector */}
          <OttPackSelector />

          {/* Language Filter */}
          <LanguageFilter />

          {/* OTT Content Preview */}
          <OttContentPreview />
        </div>

        {/* Right Sidebar - Live Preview & Bundle Summary */}
        <aside className="form-shell stack explorer-preview">
          <div className="section-heading compact">
            <div>
              <span className="eyebrow accent">📋 Live Preview</span>
              <h2 className="section-title">Journey snapshot</h2>
            </div>
            <p className="section-note">Selected journey stays here while you refine filters</p>
          </div>

          {selectedOffering ? (
            <>
              <div className="preview-card">
                <div className="pill">{selectedOffering.bundleName}</div>
                <h3>{selectedOffering.title}</h3>
                <p className="muted">
                  {selectedOffering.origin} → {selectedOffering.destination}
                </p>
                <div className="detail-list">
                  <div>
                    <span>Departure</span>
                    <span>{selectedOffering.departure}</span>
                  </div>
                  <div>
                    <span>Journey Duration</span>
                    <span>{selectedOffering.duration}</span>
                  </div>
                  <div>
                    <span>Included OTT Hours</span>
                    <span>{selectedOffering.includesOttHours} hours</span>
                  </div>
                  <div>
                    <span>Travel Price</span>
                    <span>{formatCurrency(selectedOffering.price)}</span>
                  </div>
                </div>
              </div>

              {/* Bundle Booking Summary */}
              <BundleBookingSummary
                selectedOffering={selectedOffering}
                onBookingComplete={() => {
                  setBookingComplete(true);
                  setTimeout(() => setBookingComplete(false), 3000);
                }}
              />

              {bookingComplete && (
                <div className="preview-card">
                  <span className="pill strong">✅ Booking added to cart</span>
                  <p className="muted">Your journey + OTT bundle has been saved. Proceed to checkout to complete your booking.</p>
                </div>
              )}

              <div className="content-list">
                <div className="content-row">
                  <div>
                    <strong>Next step</strong>
                    <small>Select an OTT pack above, choose your language, and click &quot;Book With Ticket&quot; to finalize your bundle.</small>
                  </div>
                </div>
              </div>

              <div className="split-actions">
                <Link href={`/travel/${selectedOffering.id}`} className="button secondary full-width">
                  Full details
                </Link>
              </div>
            </>
          ) : (
            <div className="empty-state">No journey selected. Click a journey card to preview it here.</div>
          )}
        </aside>
      </section>
    </div>
  );
}
