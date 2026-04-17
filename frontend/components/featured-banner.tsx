"use client";

import { useEffect, useState } from "react";

import type { FeaturedSlide } from "@/lib/ott-data";

type FeaturedBannerProps = {
  slides: FeaturedSlide[];
  onPrimaryAction: () => void;
};

export function FeaturedBanner({ slides, onPrimaryAction }: FeaturedBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((value) => (value + 1) % slides.length);
    }, 5200);

    return () => window.clearInterval(interval);
  }, [slides.length]);

  const slide = slides[activeIndex];

  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Featured Content Banner</span>
          <h2 className="section-title">Travel-friendly spotlight</h2>
        </div>
        <p className="section-note">Auto-slides through focused travel entertainment and wallet messaging.</p>
      </div>

      <article className="featured-banner">
        <div className="featured-banner-copy">
          <span className="pill strong">{slide.eyebrow}</span>
          <h3>{slide.title}</h3>
          <p className="muted">{slide.description}</p>
          <button type="button" className="button primary" onClick={onPrimaryAction}>
            {slide.cta}
          </button>
        </div>

        <div className="featured-banner-stack">
          {slides.map((item, index) => (
            <button key={item.id} type="button" className={`banner-chip ${index === activeIndex ? "active" : ""}`} onClick={() => setActiveIndex(index)}>
              <strong>{item.eyebrow}</strong>
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}
