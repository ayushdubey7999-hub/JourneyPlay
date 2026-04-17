"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { selectOttPack, selectPack as selectPackAction } from "@/lib/redux/slices/ottPackSlice";
import { formatRupee } from "@/lib/format";

export function OttPackSelector() {
  const dispatch = useAppDispatch();
  const { packs, selectedPackId } = useAppSelector(selectOttPack);

  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">🎬 Entertainment Pack Selection</span>
          <h2 className="section-title">Choose your viewing pack</h2>
        </div>
        <p className="section-note">Select the perfect duration for your journey duration</p>
      </div>

      <div className="pack-grid">
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            className={`pack-card ${pack.id === selectedPackId ? "selected" : ""} ${pack.recommended ? "recommended" : ""}`}
            onClick={() => dispatch(selectPackAction(pack.id))}
          >
            <div className="pack-card-top">
              <strong>{pack.name}</strong>
              {pack.recommended ? <span className="pill strong">Recommended</span> : <span className="pill">{pack.badge}</span>}
            </div>
            <div className="pack-price">{formatRupee(pack.price)}</div>
            <p className="muted">{pack.description}</p>
            <div className="pack-meta">
              <span>{pack.hours} hour{pack.hours > 1 ? "s" : ""}</span>
              <span>Viewing time</span>
            </div>
            <div className="pack-languages">
              <span className="muted">Languages:</span>
              <div className="pill-row">
                {pack.languages.slice(0, 3).map((lang) => (
                  <span key={lang} className="pill subtle">
                    {lang}
                  </span>
                ))}
                {pack.languages.length > 3 && <span className="pill subtle">+{pack.languages.length - 3}</span>}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
