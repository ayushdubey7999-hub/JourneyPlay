"use client";

import type { QuickCategory } from "@/lib/ott-data";

type QuickCategoryGridProps = {
  categories: QuickCategory[];
  onSelectCategory: (categoryId: QuickCategory["id"]) => void;
};

export function QuickCategoryGrid({ categories, onSelectCategory }: QuickCategoryGridProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Quick Watch Categories</span>
          <h2 className="section-title">Fast navigation for travelers</h2>
        </div>
        <p className="section-note">Find the right shelf in a single tap.</p>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <button key={category.id} type="button" className="category-card" onClick={() => onSelectCategory(category.id)}>
            <span className="category-icon">{category.icon}</span>
            <strong>{category.title}</strong>
            <span className="muted">{category.description}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
