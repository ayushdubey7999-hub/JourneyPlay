"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  selectAllBundles,
  selectAllContent,
  addBundle,
  setFeaturedContent
} from "@/lib/redux/slices/bundleSlice";
import type { OttBundle } from "@/lib/redux/slices/bundleSlice";

export function ContentBundleManagement() {
  const dispatch = useAppDispatch();
  const bundles = useAppSelector(selectAllBundles);
  const content = useAppSelector(selectAllContent);
  const [activeTab, setActiveTab] = useState<"bundles" | "content">("bundles");
  const [selectedBundle, setSelectedBundle] = useState<OttBundle | null>(bundles[0] || null);
  const [showBundleForm, setShowBundleForm] = useState(false);
  const [bundleForm, setBundleForm] = useState<Partial<OttBundle>>({});

  const handleAddBundle = () => {
    if (bundleForm.name && bundleForm.hours && bundleForm.price) {
      const newBundle: OttBundle = {
        id: `bundle-${Date.now()}`,
        name: bundleForm.name,
        hours: bundleForm.hours,
        price: bundleForm.price,
        description: bundleForm.description || "",
        contentCategories: bundleForm.contentCategories || [],
        languages: bundleForm.languages || ["Hindi", "English"],
        associatedPartners: [],
        regions: ["India"],
        isPromo: bundleForm.isPromo || false,
        promoDiscount: bundleForm.promoDiscount || undefined,
        createdDate: new Date().toISOString().split("T")[0],
        status: "active",
        assignedContentCount: 0
      };
      dispatch(addBundle(newBundle));
      setBundleForm({});
      setShowBundleForm(false);
    }
  };

  return (
    <section className="section stack">
      <div className="section-heading">
        <div>
          <span className="eyebrow accent">🎬 Content & Bundle Management</span>
          <h2 className="section-title">Manage OTT content and travel bundles</h2>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          type="button"
          className={`tab ${activeTab === "bundles" ? "active" : ""}`}
          onClick={() => setActiveTab("bundles")}
        >
          📦 OTT Bundles ({bundles.length})
        </button>
        <button
          type="button"
          className={`tab ${activeTab === "content" ? "active" : ""}`}
          onClick={() => setActiveTab("content")}
        >
          🎥 Content ({content.length})
        </button>
      </div>

      {activeTab === "bundles" && (
        <div className="stack">
          <div className="section-heading compact">
            <h3>OTT Bundles</h3>
            <button type="button" className="button primary" onClick={() => setShowBundleForm(!showBundleForm)}>
              {showBundleForm ? "Cancel" : "+ Create Bundle"}
            </button>
          </div>

          {showBundleForm && (
            <div className="panel form-panel stack">
              <h4>Create New Bundle</h4>
              <div className="form-grid">
                <div className="field">
                  <label>Bundle Name</label>
                  <input
                    placeholder="e.g., Premium Journey 5h"
                    value={bundleForm.name || ""}
                    onChange={(e) => setBundleForm({ ...bundleForm, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Hours</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="5"
                    value={bundleForm.hours || ""}
                    onChange={(e) => setBundleForm({ ...bundleForm, hours: parseInt(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="59"
                    value={bundleForm.price || ""}
                    onChange={(e) => setBundleForm({ ...bundleForm, price: parseInt(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <input
                    placeholder="Bundle description"
                    value={bundleForm.description || ""}
                    onChange={(e) => setBundleForm({ ...bundleForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="split-actions">
                <button type="button" className="button primary" onClick={handleAddBundle}>
                  Create Bundle
                </button>
                <button type="button" className="button secondary" onClick={() => setShowBundleForm(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Bundles Grid */}
          <div className="admin-grid">
            <div className="admin-list">
              <div className="list-container">
                {bundles.map((bundle) => (
                  <div
                    key={bundle.id}
                    className={`list-item ${selectedBundle?.id === bundle.id ? "selected" : ""}`}
                    onClick={() => setSelectedBundle(bundle)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="list-item-header">
                      <strong>{bundle.name}</strong>
                      <span className="pill">{bundle.hours}h</span>
                    </div>
                    <div className="list-item-meta">
                      <span>₹{bundle.price}</span>
                      <span>{bundle.assignedContentCount} items</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedBundle && (
              <div className="admin-details panel stack">
                <h3>{selectedBundle.name}</h3>
                <div className="detail-grid">
                  <div>
                    <span className="label">Price</span>
                    <span>₹{selectedBundle.price}</span>
                  </div>
                  <div>
                    <span className="label">Hours</span>
                    <span>{selectedBundle.hours}h</span>
                  </div>
                  <div>
                    <span className="label">Status</span>
                    <span className={`pill ${selectedBundle.status}`}>{selectedBundle.status}</span>
                  </div>
                  <div>
                    <span className="label">Content Items</span>
                    <span>{selectedBundle.assignedContentCount}</span>
                  </div>
                  <div>
                    <span className="label">Created</span>
                    <span>{selectedBundle.createdDate}</span>
                  </div>
                </div>

                <div className="section-heading compact">
                  <h4>Supported Languages</h4>
                </div>
                <div className="tag-row">
                  {selectedBundle.languages.map((lang) => (
                    <span key={lang} className="pill">
                      {lang}
                    </span>
                  ))}
                </div>

                <div className="section-heading compact">
                  <h4>Content Categories</h4>
                </div>
                <div className="tag-row">
                  {selectedBundle.contentCategories.length > 0 ? (
                    selectedBundle.contentCategories.map((cat) => (
                      <span key={cat} className="pill">
                        {cat}
                      </span>
                    ))
                  ) : (
                    <span className="muted">No categories selected</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "content" && (
        <div className="stack">
          <div className="section-heading compact">
            <h3>OTT Content Library</h3>
          </div>

          <div className="grid-2">
            {content.map((item) => (
              <article key={item.id} className="card">
                <div className="card-topline">
                  <strong>{item.title}</strong>
                  {item.isFeatured && <span className="pill accent">⭐ Featured</span>}
                </div>
                <p className="muted">{item.category}</p>
                <div className="detail-list">
                  <div>
                    <span>Duration</span>
                    <span>{item.durationMinutes} min</span>
                  </div>
                  <div>
                    <span>Language</span>
                    <span>{item.language}</span>
                  </div>
                  <div>
                    <span>Rating</span>
                    <span>{item.rating}</span>
                  </div>
                  <div>
                    <span>In Bundles</span>
                    <span>{item.bundleIds.length}</span>
                  </div>
                </div>
                <div className="split-actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => dispatch(setFeaturedContent({ contentId: item.id, isFeatured: !item.isFeatured }))}
                  >
                    {item.isFeatured ? "Unstar" : "Star"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
