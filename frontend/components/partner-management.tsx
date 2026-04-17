"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { selectTravelPartners, selectOttPlatforms, addTravelPartner, setPartnerStatus, removeOttBundle } from "@/lib/redux/slices/partnerSlice";
import { formatCurrency } from "@/lib/format";
import type { TravelPartner } from "@/lib/redux/slices/partnerSlice";

export function PartnerManagement() {
  const dispatch = useAppDispatch();
  const travelPartners = useAppSelector(selectTravelPartners);
  const ottPlatforms = useAppSelector(selectOttPlatforms);
  const [selectedPartner, setSelectedPartner] = useState<TravelPartner | null>(travelPartners[0] || null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<TravelPartner>>({});

  const handleStatusChange = (partnerId: string, newStatus: TravelPartner["status"]) => {
    dispatch(setPartnerStatus({ id: partnerId, status: newStatus }));
  };

  const handleAddPartner = () => {
    if (formData.name && formData.email) {
      const newPartner: TravelPartner = {
        id: `partner-${Date.now()}`,
        name: formData.name,
        type: formData.type || "airline",
        status: "pending",
        email: formData.email,
        contactPerson: formData.contactPerson || "",
        revenueShare: formData.revenueShare || 20,
        ottBundlesAssigned: [],
        totalTicketsSold: 0,
        joinedDate: new Date().toISOString().split("T")[0],
        verificationStatus: "pending"
      };
      dispatch(addTravelPartner(newPartner));
      setFormData({});
      setShowAddForm(false);
    }
  };

  return (
    <section className="section stack">
      <div className="section-heading">
        <div>
          <span className="eyebrow accent">🤝 Travel & OTT Partners</span>
          <h2 className="section-title">Manage business partners</h2>
        </div>
        <button type="button" className="button primary" onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? "Cancel" : "+ Add Partner"}
        </button>
      </div>

      {showAddForm && (
        <div className="panel form-panel stack">
          <h3>Add New Partner</h3>
          <div className="form-grid">
            <div className="field">
              <label>Partner Name</label>
              <input
                placeholder="e.g., IndiGo Airlines"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Partner Type</label>
              <select value={formData.type || "airline"} onChange={(e) => setFormData({ ...formData, type: e.target.value as TravelPartner["type"] })}>
                <option value="airline">Airline</option>
                <option value="railway">Railway</option>
                <option value="hotel">Hotel</option>
                <option value="bus">Bus Operator</option>
              </select>
            </div>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="contact@partner.com"
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Contact Person</label>
              <input
                placeholder="Full name"
                value={formData.contactPerson || ""}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Revenue Share %</label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="20"
                value={formData.revenueShare || ""}
                onChange={(e) => setFormData({ ...formData, revenueShare: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div className="split-actions">
            <button type="button" className="button primary" onClick={handleAddPartner}>
              Add Partner
            </button>
            <button type="button" className="button secondary" onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Partners List */}
      <div className="admin-grid">
        <div className="admin-list">
          <h3>Travel Partners ({travelPartners.length})</h3>
          <div className="list-container">
            {travelPartners.map((partner) => (
              <div
                key={partner.id}
                className={`list-item ${selectedPartner?.id === partner.id ? "selected" : ""}`}
                onClick={() => setSelectedPartner(partner)}
                role="button"
                tabIndex={0}
              >
                <div className="list-item-header">
                  <strong>{partner.name}</strong>
                  <span className={`pill ${partner.status}`}>{partner.status}</span>
                </div>
                <div className="list-item-meta">
                  <span>{partner.type}</span>
                  <span>{partner.totalTicketsSold} tickets</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Partner Details */}
        {selectedPartner && (
          <div className="admin-details panel stack">
            <h3>{selectedPartner.name}</h3>

            <div className="detail-grid">
              <div>
                <span className="label">Status</span>
                <select
                  value={selectedPartner.status}
                  onChange={(e) => handleStatusChange(selectedPartner.id, e.target.value as TravelPartner["status"])}
                  className="status-select"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div>
                <span className="label">Type</span>
                <span className="pill">{selectedPartner.type}</span>
              </div>
              <div>
                <span className="label">Email</span>
                <span>{selectedPartner.email}</span>
              </div>
              <div>
                <span className="label">Contact</span>
                <span>{selectedPartner.contactPerson}</span>
              </div>
              <div>
                <span className="label">Revenue Share</span>
                <span>{selectedPartner.revenueShare}%</span>
              </div>
              <div>
                <span className="label">Tickets Sold</span>
                <span>{selectedPartner.totalTicketsSold}</span>
              </div>
              <div>
                <span className="label">Joined</span>
                <span>{selectedPartner.joinedDate}</span>
              </div>
              <div>
                <span className="label">Verified</span>
                <span className={`pill ${selectedPartner.verificationStatus}`}>{selectedPartner.verificationStatus}</span>
              </div>
            </div>

            {/* OTT Bundles Assigned */}
            <div className="section-heading compact">
              <h4>Assigned OTT Bundles</h4>
            </div>
            <div className="tag-row">
              {selectedPartner.ottBundlesAssigned.length > 0 ? (
                selectedPartner.ottBundlesAssigned.map((bundleId) => (
                  <span key={bundleId} className="pill">
                    {bundleId}
                    <button
                      type="button"
                      className="pill-close"
                      onClick={() => dispatch(removeOttBundle({ partnerId: selectedPartner.id, bundleId }))}
                      aria-label="Remove bundle"
                    >
                      ×
                    </button>
                  </span>
                ))
              ) : (
                <span className="muted">No OTT bundles assigned</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* OTT Platforms */}
      <section className="section stack">
        <div className="section-heading compact">
          <h3>OTT Platforms</h3>
        </div>
        <div className="grid-3">
          {ottPlatforms.map((platform) => (
            <article key={platform.id} className="card">
              <div className="card-topline">
                <strong>{platform.name}</strong>
                <span className={`pill ${platform.status}`}>{platform.status}</span>
              </div>
              <div className="detail-list">
                <div>
                  <span>Content</span>
                  <span>{platform.contentCount} items</span>
                </div>
                <div>
                  <span>Revenue</span>
                  <span>{formatCurrency(platform.revenue)}</span>
                </div>
                <div>
                  <span>Commission</span>
                  <span>{platform.commissioning}%</span>
                </div>
              </div>
              <div className="tag-row">
                {platform.supportedLanguages.map((lang) => (
                  <span key={lang} className="pill">
                    {lang}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
