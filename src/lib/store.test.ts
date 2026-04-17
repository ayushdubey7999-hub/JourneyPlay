import { beforeEach, describe, expect, it } from "vitest";

import {
  createBooking,
  createOffering,
  createPartner,
  extendSession,
  getActiveSessions,
  getAllBookings,
  getAllSessions,
  getAnalytics,
  getOfferingById,
  getPartnerById,
  getSessionsForUser,
  listContent,
  resetStore,
  type TravelMode
} from "./store";

describe("Store: Booking and Session flow", () => {
  beforeEach(async () => {
    await resetStore();
  });

  it("should create a booking and associated session", async () => {
    const { booking, session } = await createBooking({
      userId: "user-traveler",
      offeringId: "offering-train-aurora",
      travelDate: "2026-05-02",
      passengers: 1
    });

    expect(booking.userId).toBe("user-traveler");
    expect(booking.bookingReference).toMatch(/^JP-\d{4}$/);
    expect(session.bookingId).toBe(booking.id);
    expect(session.status).toBe("active");
  });

  it("should not allow booking when seats are unavailable", async () => {
    await expect(
      createBooking({
        userId: "user-traveler",
        offeringId: "offering-train-aurora",
        travelDate: "2026-05-02",
        passengers: 999
      })
    ).rejects.toThrow("Not enough seats available");
  });

  it("should extend session content window", async () => {
    const { session } = await createBooking({
      userId: "user-traveler",
      offeringId: "offering-train-aurora",
      travelDate: "2026-05-02",
      passengers: 1
    });

    const extended = await extendSession(session.id, 30);
    expect(extended.topUpMinutes).toBe(30);
    expect(extended.contentLimit).toBe(session.contentLimit + 30);
  });

  it("should track sessions by user", async () => {
    await createBooking({
      userId: "user-traveler",
      offeringId: "offering-train-aurora",
      travelDate: "2026-05-02",
      passengers: 1
    });

    const sessions = await getSessionsForUser("user-traveler");
    expect(sessions.length).toBeGreaterThan(0);
    expect(sessions.every((entry) => entry.userId === "user-traveler")).toBe(true);
  });
});

describe("Store: Partner and offering management", () => {
  beforeEach(async () => {
    await resetStore();
  });

  it("should create a partner with initial state", async () => {
    const partner = await createPartner({
      ownerUserId: "user-new-partner",
      name: "New Operator",
      payoutAccount: "acct_new",
      commissionRate: 10
    });

    expect(partner.status).toBe("pending");
    expect(partner.offeringCount).toBe(0);
  });

  it("should create offering and increment partner offering count", async () => {
    const partner = await createPartner({
      ownerUserId: "user-new-partner",
      name: "New Operator",
      payoutAccount: "acct_new",
      commissionRate: 10
    });

    await createOffering({
      partnerId: partner.id,
      title: "Test Route",
      travelMode: "train" as TravelMode,
      origin: "City A",
      destination: "City B",
      departure: "10:00",
      duration: "2h",
      price: 100,
      rating: 4.5,
      availableSeats: 20,
      tags: ["tag1"],
      bundleName: "Test Bundle",
      includesOttHours: 5
    });

    const updated = await getPartnerById(partner.id);
    expect(updated?.offeringCount).toBe(1);
  });

  it("should fail creating offering for missing partner", async () => {
    await expect(
      createOffering({
        partnerId: "missing",
        title: "Bad",
        travelMode: "train" as TravelMode,
        origin: "A",
        destination: "B",
        departure: "10:00",
        duration: "1h",
        price: 50,
        rating: 4,
        availableSeats: 10,
        tags: [],
        bundleName: "Bundle",
        includesOttHours: 1
      })
    ).rejects.toThrow("Partner not found");
  });
});

describe("Store: Content and analytics", () => {
  beforeEach(async () => {
    await resetStore();
  });

  it("should list content by partner", async () => {
    const result = await listContent({ partnerId: "partner-alpine", page: 1, pageSize: 50 });
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((item) => item.partnerId === "partner-alpine")).toBe(true);
  });

  it("should calculate analytics", async () => {
    const analytics = await getAnalytics();
    expect(analytics.totalBookings).toBeGreaterThan(0);
    expect(analytics.totalRevenue).toBeGreaterThan(0);
    expect(analytics.activeSessions).toBeGreaterThan(0);
  });

  it("should return sorted admin queries", async () => {
    const bookings = await getAllBookings({ page: 1, pageSize: 50 });
    const sessions = await getAllSessions({ page: 1, pageSize: 50 });
    expect(bookings.items.length).toBeGreaterThan(0);
    expect(sessions.items.length).toBeGreaterThan(0);
  });

  it("should expose active sessions and offerings", async () => {
    const active = await getActiveSessions();
    const offering = await getOfferingById("offering-train-aurora");
    expect(active.length).toBeGreaterThan(0);
    expect(offering?.id).toBe("offering-train-aurora");
  });
});