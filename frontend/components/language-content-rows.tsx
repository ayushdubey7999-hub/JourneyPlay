"use client";

import type { ContentLanguage, OttContent } from "@/lib/ott-data";

type LanguageRow = {
  language: ContentLanguage;
  label: string;
  items: OttContent[];
};

type LanguageContentRowsProps = {
  selectedLanguage: ContentLanguage;
  rows: LanguageRow[];
  onLanguageChange: (language: ContentLanguage) => void;
  onPlay: (contentId: string) => void;
};

export function LanguageContentRows({ selectedLanguage, rows, onLanguageChange, onPlay }: LanguageContentRowsProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Language-Based Content</span>
          <h2 className="section-title">Pick a language, then go fast</h2>
        </div>
        <div className="pill-row wrap">
          {rows.map((row) => (
            <button key={row.language} type="button" className={`pill ${selectedLanguage === row.language ? "strong active" : ""}`} onClick={() => onLanguageChange(row.language)}>
              {row.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stack">
        {rows.map((row) => (
          <article key={row.language} className={`panel language-panel ${selectedLanguage === row.language ? "selected" : ""}`}>
            <div className="section-heading compact">
              <div>
                <h3>{row.label}</h3>
                <p className="section-note">Filtered by {row.language.toLowerCase()} for traveler-friendly browsing.</p>
              </div>
              <span className="pill strong">{row.items.length} picks</span>
            </div>
            <div className="shelf-row slim">
              {row.items.map((item) => (
                <button key={item.id} type="button" className="content-card language-card" onClick={() => onPlay(item.id)}>
                  <div className="card-topline">
                    <span className="pill">{item.durationMinutes}m</span>
                    <span className="muted">{item.partner}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.languageStory}</p>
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
