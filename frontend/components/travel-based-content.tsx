"use client";

import type { OttContent } from "@/lib/ott-data";

type TravelGroup = {
  title: string;
  description: string;
  badge: string;
  items: OttContent[];
};

type TravelBasedContentProps = {
  groups: TravelGroup[];
  onStartWatching: (contentId: string) => void;
};

export function TravelBasedContent({ groups, onStartWatching }: TravelBasedContentProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Travel-Based Content</span>
          <h2 className="section-title">Content tuned to your journey duration</h2>
        </div>
        <p className="section-note">Short trips surface short-form entertainment first; long journeys unlock bigger watches.</p>
      </div>

      <div className="stack">
        {groups.map((group) => (
          <article key={group.title} className="panel group-panel">
            <div className="section-heading compact">
              <div>
                <span className="pill strong">{group.badge}</span>
                <h3>{group.title}</h3>
              </div>
              <p className="section-note">{group.description}</p>
            </div>
            <div className="shelf-row slim">
              {group.items.map((item) => (
                <button key={item.id} type="button" className="content-card" onClick={() => onStartWatching(item.id)}>
                  <div className="card-topline">
                    <span className="pill">{item.durationMinutes}m</span>
                    <span className="muted">{item.language}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.description}</p>
                  <span className="pill subtle">{item.category}</span>
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
