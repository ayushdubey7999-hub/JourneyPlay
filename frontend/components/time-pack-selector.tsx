"use client";

import { formatRupee } from "@/lib/format";
import type { TimePack } from "@/lib/ott-data";

type TimePackSelectorProps = {
  packs: TimePack[];
  onSelectPack: (pack: TimePack) => void;
};

export function TimePackSelector({ packs, onSelectPack }: TimePackSelectorProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Quick Time Pack Purchase</span>
          <h2 className="section-title">Add viewing hours instantly</h2>
        </div>
        <p className="section-note">Tap a pack to top up the viewing wallet without leaving the home tab.</p>
      </div>

      <div className="pack-grid">
        {packs.map((pack) => (
          <button key={pack.id} type="button" className={`pack-card ${pack.recommended ? "recommended" : ""}`} onClick={() => onSelectPack(pack)}>
            <div className="pack-card-top">
              <strong>{pack.name}</strong>
              {pack.recommended ? <span className="pill strong">Recommended</span> : <span className="pill">{pack.badge}</span>}
            </div>
            <div className="pack-price">{formatRupee(pack.price)}</div>
            <p className="muted">{pack.description}</p>
            <div className="pack-meta">
              <span>{pack.minutes / 60} hour{pack.minutes > 60 ? "s" : ""}</span>
              <span>Add viewing time</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
