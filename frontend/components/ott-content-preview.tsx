"use client";

import type { OttContent } from "@/lib/ott-data";
import { contentCatalog } from "@/lib/ott-data";
import { useAppSelector } from "@/lib/redux/hooks";
import { selectLanguage } from "@/lib/redux/slices/languageSlice";

type OttContentCategory = {
  id: string;
  title: string;
  description: string;
  items: OttContent[];
};

export function OttContentPreview() {
  const language = useAppSelector(selectLanguage);
  const selectedLanguage = language.selectedLanguage;

  const categories: OttContentCategory[] = [
    {
      id: "short-movies",
      title: "Short Movies",
      description: "Under 1 hour, perfect for quick watches",
      items: contentCatalog.filter((c) => c.durationMinutes <= 60 && c.language === selectedLanguage).slice(0, 4)
    },
    {
      id: "movies",
      title: "Full-Length Movies",
      description: "1–2 hours, ideal for medium journeys",
      items: contentCatalog.filter((c) => c.durationMinutes > 60 && c.durationMinutes <= 120 && c.language === selectedLanguage).slice(0, 4)
    },
    {
      id: "series",
      title: "Series Episodes",
      description: "Binge-worthy series content",
      items: contentCatalog.filter((c) => c.category === "Series Episodes" && c.language === selectedLanguage).slice(0, 4)
    },
    {
      id: "regional",
      title: "Regional Content",
      description: `Trending in ${selectedLanguage}`,
      items: contentCatalog.filter((c) => c.language === selectedLanguage && c.trending).slice(0, 4)
    },
    {
      id: "kids",
      title: "Kids Content",
      description: "Family-friendly entertainment",
      items: contentCatalog.filter((c) => c.category === "Kids Content").slice(0, 4)
    }
  ];

  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">🎥 Content Preview</span>
          <h2 className="section-title">What&apos;s available in {selectedLanguage}</h2>
        </div>
        <p className="section-note">Browse what you can watch on your selected pack</p>
      </div>

      <div className="stack">
        {categories.map((category) => (
          <article key={category.id} className="panel group-panel">
            <div className="section-heading compact">
              <div>
                <h3>{category.title}</h3>
                <p className="section-note">{category.description}</p>
              </div>
            </div>
            {category.items.length > 0 ? (
              <div className="shelf-row">
                {category.items.map((item) => (
                  <button key={item.id} type="button" className="content-card">
                    <div className="card-topline">
                      <span className="pill">{item.durationMinutes}m</span>
                      <span className="pill">{item.language}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="muted">{item.description}</p>
                    <span className="pill subtle">{item.category}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-state">No content available in {selectedLanguage} for this category.</div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
