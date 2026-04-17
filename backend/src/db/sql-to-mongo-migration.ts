import { randomUUID } from "node:crypto";

import { getDb } from "@/lib/db/mongodb";

type SqlRow = Record<string, unknown>;

type MigrationPayload = {
  users?: SqlRow[];
  partners?: SqlRow[];
  offerings?: SqlRow[];
  bookings?: SqlRow[];
  sessions?: SqlRow[];
  content?: SqlRow[];
};

function mapId(value: unknown, prefix: string) {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }

  return `${prefix}-${randomUUID()}`;
}

function toNumber(value: unknown, fallback = 0) {
  if (typeof value === "number") {
    return value;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toStringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function mapUsers(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "user"),
    name: toStringValue(row.name, "Unknown"),
    email: toStringValue(row.email).toLowerCase(),
    role: (toStringValue(row.role, "traveler") as "traveler" | "partner" | "admin"),
    avatar: toStringValue(row.avatar, "JP"),
    password: toStringValue(row.password, "demo123"),
    createdAt: toStringValue(row.created_at, new Date().toISOString())
  }));
}

function mapPartners(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "partner"),
    ownerUserId: toStringValue(row.owner_user_id),
    name: toStringValue(row.name, "Partner"),
    status: (toStringValue(row.status, "pending") as "active" | "pending"),
    offeringCount: toNumber(row.offering_count, 0),
    payoutAccount: toStringValue(row.payout_account),
    commissionRate: toNumber(row.commission_rate, 0),
    createdAt: toStringValue(row.created_at, new Date().toISOString())
  }));
}

function mapOfferings(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "offering"),
    partnerId: toStringValue(row.partner_id),
    title: toStringValue(row.title),
    travelMode: toStringValue(row.travel_mode, "train"),
    origin: toStringValue(row.origin),
    destination: toStringValue(row.destination),
    departure: toStringValue(row.departure),
    duration: toStringValue(row.duration),
    price: toNumber(row.price),
    rating: toNumber(row.rating, 4.5),
    availableSeats: toNumber(row.available_seats),
    tags: Array.isArray(row.tags) ? row.tags : [],
    bundleName: toStringValue(row.bundle_name),
    includesOttHours: toNumber(row.includes_ott_hours, 1),
    createdAt: toStringValue(row.created_at, new Date().toISOString())
  }));
}

function mapBookings(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "booking"),
    userId: toStringValue(row.user_id),
    offeringId: toStringValue(row.offering_id),
    bookingReference: toStringValue(row.booking_reference, `JP-${Math.floor(Math.random() * 9000) + 1000}`),
    travelDate: toStringValue(row.travel_date),
    passengers: toNumber(row.passengers, 1),
    total: toNumber(row.total, 0),
    status: toStringValue(row.status, "pending"),
    createdAt: toStringValue(row.created_at, new Date().toISOString()),
    sessionId: toStringValue(row.session_id) || undefined
  }));
}

function mapSessions(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "session"),
    userId: toStringValue(row.user_id),
    bookingId: toStringValue(row.booking_id),
    contentLimit: toNumber(row.content_limit, 60),
    contentUsed: toNumber(row.content_used, 0),
    startedAt: toStringValue(row.started_at, new Date().toISOString()),
    expiresAt: toStringValue(row.expires_at, new Date(Date.now() + 60 * 60 * 1000).toISOString()),
    status: toStringValue(row.status, "active"),
    topUpMinutes: toNumber(row.top_up_minutes, 0)
  }));
}

function mapContent(rows: SqlRow[]) {
  return rows.map((row) => ({
    id: mapId(row.id, "content"),
    title: toStringValue(row.title),
    genre: toStringValue(row.genre),
    type: toStringValue(row.type, "movie"),
    duration: toStringValue(row.duration),
    maturityRating: toStringValue(row.maturity_rating),
    description: toStringValue(row.description),
    partnerId: toStringValue(row.partner_id),
    createdAt: toStringValue(row.created_at, new Date().toISOString())
  }));
}

export async function migrateSqlRowsToMongo(payload: MigrationPayload) {
  const db = await getDb();

  if (payload.users?.length) {
    await db.collection("users").insertMany(mapUsers(payload.users));
  }

  if (payload.partners?.length) {
    await db.collection("partners").insertMany(mapPartners(payload.partners));
  }

  if (payload.offerings?.length) {
    await db.collection("offerings").insertMany(mapOfferings(payload.offerings));
  }

  if (payload.bookings?.length) {
    await db.collection("bookings").insertMany(mapBookings(payload.bookings));
  }

  if (payload.sessions?.length) {
    await db.collection("sessions").insertMany(mapSessions(payload.sessions));
  }

  if (payload.content?.length) {
    await db.collection("content").insertMany(mapContent(payload.content));
  }
}
