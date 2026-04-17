import { type Filter, type Sort } from "mongodb";

import { getDb } from "@/lib/db/mongodb";

export type Role = "traveler" | "partner" | "admin";
export type TravelMode = "train" | "bus" | "hotel";
export type SessionStatus = "active" | "expired" | "scheduled";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  password: string;
  createdAt: string;
}

export interface Partner {
  id: string;
  name: string;
  ownerUserId: string;
  status: "active" | "pending";
  offeringCount: number;
  payoutAccount: string;
  commissionRate: number;
  createdAt: string;
}

export interface Offering {
  id: string;
  partnerId: string;
  title: string;
  travelMode: TravelMode;
  origin: string;
  destination: string;
  departure: string;
  duration: string;
  price: number;
  rating: number;
  availableSeats: number;
  tags: string[];
  bundleName: string;
  includesOttHours: number;
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  offeringId: string;
  bookingReference: string;
  travelDate: string;
  passengers: number;
  total: number;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
  sessionId?: string;
}

export interface OttSession {
  id: string;
  userId: string;
  bookingId: string;
  contentLimit: number;
  contentUsed: number;
  startedAt: string;
  expiresAt: string;
  status: SessionStatus;
  topUpMinutes: number;
}

export interface ContentItem {
  id: string;
  title: string;
  genre: string;
  type: "movie" | "series" | "sports" | "kids";
  duration: string;
  maturityRating: string;
  description: string;
  partnerId: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
}

export interface StoreState {
  users: User[];
  partners: Partner[];
  offerings: Offering[];
  bookings: Booking[];
  sessions: OttSession[];
  content: ContentItem[];
  testimonials: Testimonial[];
}

type Pagination = {
  page?: number;
  pageSize?: number;
};

type PagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

const demoNow = new Date("2026-04-16T10:00:00.000Z");
const minutesFrom = (base: Date, minutes: number) => new Date(base.getTime() + minutes * 60_000).toISOString();
const formatBookingReference = () => `JP-${Math.floor(1000 + Math.random() * 9000)}`;

function normalizePage(input?: number) {
  return Number.isFinite(input) && Number(input) > 0 ? Number(input) : 1;
}

function normalizePageSize(input?: number) {
  const value = Number.isFinite(input) ? Number(input) : 12;
  return Math.max(1, Math.min(value, 100));
}

function getPagination(input: Pagination = {}) {
  const page = normalizePage(input.page);
  const pageSize = normalizePageSize(input.pageSize);
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize
  };
}

function buildRegex(value?: string) {
  if (!value?.trim()) {
    return undefined;
  }

  return { $regex: value.trim(), $options: "i" };
}

function demoSeed(): StoreState {
  const now = new Date().toISOString();

  return {
    users: [
      { id: "user-traveler", name: "Ava Stone", email: "ava@journeyplay.com", role: "traveler", avatar: "AS", password: "demo123", createdAt: now },
      { id: "user-partner", name: "Milo Chen", email: "milo@alpinerail.example", role: "partner", avatar: "MC", password: "demo123", createdAt: now },
      { id: "user-admin", name: "Jordan Patel", email: "admin@journeyplay.com", role: "admin", avatar: "JP", password: "demo123", createdAt: now }
    ],
    partners: [
      {
        id: "partner-alpine",
        name: "Alpine Rail",
        ownerUserId: "user-partner",
        status: "active",
        offeringCount: 2,
        payoutAccount: "acct_alpine_01",
        commissionRate: 8,
        createdAt: now
      },
      {
        id: "partner-sunline",
        name: "Sunline Coaches",
        ownerUserId: "user-admin",
        status: "pending",
        offeringCount: 1,
        payoutAccount: "acct_sunline_01",
        commissionRate: 11,
        createdAt: now
      }
    ],
    offerings: [
      {
        id: "offering-train-aurora",
        partnerId: "partner-alpine",
        title: "Aurora Express",
        travelMode: "train",
        origin: "Seattle",
        destination: "Portland",
        departure: "07:40",
        duration: "3h 15m",
        price: 79,
        rating: 4.8,
        availableSeats: 18,
        tags: ["Wi-Fi", "Quiet car", "Breakfast"],
        bundleName: "Weekend Stream + Ride",
        includesOttHours: 6,
        createdAt: now
      },
      {
        id: "offering-bus-coast",
        partnerId: "partner-sunline",
        title: "Coast Connector",
        travelMode: "bus",
        origin: "San Diego",
        destination: "Los Angeles",
        departure: "13:20",
        duration: "2h 25m",
        price: 34,
        rating: 4.6,
        availableSeats: 26,
        tags: ["USB-C", "Snack pack", "Reclining seat"],
        bundleName: "Afternoon Binge Bundle",
        includesOttHours: 4,
        createdAt: now
      },
      {
        id: "offering-hotel-nova",
        partnerId: "partner-alpine",
        title: "Nova Harbor Stay",
        travelMode: "hotel",
        origin: "Austin",
        destination: "Downtown Harbor",
        departure: "Check-in 15:00",
        duration: "1 night",
        price: 182,
        rating: 4.9,
        availableSeats: 9,
        tags: ["Late checkout", "Movie lounge", "Breakfast"],
        bundleName: "Suite & Screen",
        includesOttHours: 12,
        createdAt: now
      }
    ],
    bookings: [
      {
        id: "booking-demo-1",
        userId: "user-traveler",
        offeringId: "offering-train-aurora",
        bookingReference: "JP-8142",
        travelDate: "2026-05-02",
        passengers: 2,
        total: 158,
        status: "confirmed",
        createdAt: minutesFrom(demoNow, -1440),
        sessionId: "session-demo-1"
      }
    ],
    sessions: [
      {
        id: "session-demo-1",
        userId: "user-traveler",
        bookingId: "booking-demo-1",
        contentLimit: 240,
        contentUsed: 87,
        startedAt: minutesFrom(demoNow, -60),
        expiresAt: minutesFrom(demoNow, 180),
        status: "active",
        topUpMinutes: 0
      },
      {
        id: "session-expired-1",
        userId: "user-traveler",
        bookingId: "booking-expired-1",
        contentLimit: 120,
        contentUsed: 120,
        startedAt: minutesFrom(demoNow, -3000),
        expiresAt: minutesFrom(demoNow, -45),
        status: "expired",
        topUpMinutes: 30
      }
    ],
    content: [
      {
        id: "content-runner",
        title: "Night Runner",
        genre: "Thriller",
        type: "movie",
        duration: "1h 48m",
        maturityRating: "PG-13",
        description: "A nighttime courier races a citywide blackout to deliver a stolen drive.",
        partnerId: "partner-alpine",
        createdAt: now
      },
      {
        id: "content-lanes",
        title: "Open Lanes",
        genre: "Documentary",
        type: "series",
        duration: "4 episodes",
        maturityRating: "TV-G",
        description: "Route planners, mechanics, and travelers build resilient corridors across the coast.",
        partnerId: "partner-sunline",
        createdAt: now
      },
      {
        id: "content-kids",
        title: "Pocket Atlas",
        genre: "Kids",
        type: "kids",
        duration: "22m",
        maturityRating: "TV-Y",
        description: "Animated travel puzzles for younger passengers.",
        partnerId: "partner-alpine",
        createdAt: now
      }
    ],
    testimonials: [
      {
        id: "testimonial-1",
        name: "Rhea N.",
        role: "Frequent traveler",
        quote: "The booking and OTT bundle felt like one product instead of two disconnected systems."
      },
      {
        id: "testimonial-2",
        name: "Devon M.",
        role: "Partner operator",
        quote: "The partner dashboard makes offerings and payout settings easy to explain to our team."
      },
      {
        id: "testimonial-3",
        name: "Casey L.",
        role: "Platform admin",
        quote: "Session allocation is visible enough that support can resolve issues without digging through logs."
      }
    ]
  };
}

let ensureSeedPromise: Promise<void> | null = null;
let ensureIndexesPromise: Promise<void> | null = null;

async function ensureIndexes() {
  if (!ensureIndexesPromise) {
    ensureIndexesPromise = (async () => {
      const db = await getDb();
      await Promise.all([
        db.collection<User>("users").createIndexes([{ key: { id: 1 }, unique: true }, { key: { email: 1 }, unique: true }, { key: { role: 1 } }]),
        db.collection<Partner>("partners").createIndexes([{ key: { id: 1 }, unique: true }, { key: { ownerUserId: 1 } }, { key: { status: 1 } }]),
        db.collection<Offering>("offerings").createIndexes([
          { key: { id: 1 }, unique: true },
          { key: { partnerId: 1 } },
          { key: { travelMode: 1 } },
          { key: { title: "text", origin: "text", destination: "text", bundleName: "text" } }
        ]),
        db.collection<Booking>("bookings").createIndexes([{ key: { id: 1 }, unique: true }, { key: { userId: 1 } }, { key: { createdAt: -1 } }]),
        db.collection<OttSession>("sessions").createIndexes([{ key: { id: 1 }, unique: true }, { key: { userId: 1 } }, { key: { status: 1 } }]),
        db.collection<ContentItem>("content").createIndexes([
          { key: { id: 1 }, unique: true },
          { key: { partnerId: 1 } },
          { key: { title: "text", genre: "text", description: "text", type: "text" } }
        ]),
        db.collection<Testimonial>("testimonials").createIndexes([{ key: { id: 1 }, unique: true }])
      ]);
    })();
  }

  await ensureIndexesPromise;
}

async function ensureSeeded() {
  if (!ensureSeedPromise) {
    ensureSeedPromise = (async () => {
      await ensureIndexes();
      const db = await getDb();
      const userCount = await db.collection<User>("users").countDocuments();
      if (userCount > 0) {
        return;
      }

      const seed = demoSeed();
      await Promise.all([
        db.collection<User>("users").insertMany(seed.users),
        db.collection<Partner>("partners").insertMany(seed.partners),
        db.collection<Offering>("offerings").insertMany(seed.offerings),
        db.collection<Booking>("bookings").insertMany(seed.bookings),
        db.collection<OttSession>("sessions").insertMany(seed.sessions),
        db.collection<ContentItem>("content").insertMany(seed.content),
        db.collection<Testimonial>("testimonials").insertMany(seed.testimonials)
      ]);
    })();
  }

  await ensureSeedPromise;
}

function notMongo<T>(documents: Array<T & { _id?: unknown }>): T[] {
  return documents.map((document) => {
    const normalized = { ...document } as T & { _id?: unknown };
    delete normalized._id;
    return normalized as T;
  });
}

export async function resetStore() {
  const db = await getDb();
  await Promise.all([
    db.collection("users").deleteMany({}),
    db.collection("partners").deleteMany({}),
    db.collection("offerings").deleteMany({}),
    db.collection("bookings").deleteMany({}),
    db.collection("sessions").deleteMany({}),
    db.collection("content").deleteMany({}),
    db.collection("testimonials").deleteMany({})
  ]);

  ensureSeedPromise = null;
  await ensureSeeded();
}

export async function getState(): Promise<StoreState> {
  await ensureSeeded();
  const db = await getDb();

  const [users, partners, offerings, bookings, sessions, content, testimonials] = await Promise.all([
    db.collection<User>("users").find({}).toArray(),
    db.collection<Partner>("partners").find({}).toArray(),
    db.collection<Offering>("offerings").find({}).toArray(),
    db.collection<Booking>("bookings").find({}).toArray(),
    db.collection<OttSession>("sessions").find({}).toArray(),
    db.collection<ContentItem>("content").find({}).toArray(),
    db.collection<Testimonial>("testimonials").find({}).toArray()
  ]);

  return {
    users: notMongo(users),
    partners: notMongo(partners),
    offerings: notMongo(offerings),
    bookings: notMongo(bookings),
    sessions: notMongo(sessions),
    content: notMongo(content),
    testimonials: notMongo(testimonials)
  };
}

export async function getUsers() {
  await ensureSeeded();
  const db = await getDb();
  return notMongo(await db.collection<User>("users").find({}, { projection: { password: 0 } }).toArray());
}

export async function getUserById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const user = await db.collection<User>("users").findOne({ id });
  return user ? ({ ...user, _id: undefined, password: user.password } as User) : undefined;
}

export async function getUserByEmail(email: string) {
  await ensureSeeded();
  const db = await getDb();
  const user = await db.collection<User>("users").findOne({ email: email.toLowerCase() });
  return user ? ({ ...user, _id: undefined } as User) : undefined;
}

export async function createUser(input: { name: string; email: string; password: string; role?: Role; avatar?: string }) {
  await ensureSeeded();
  const db = await getDb();

  const existing = await db.collection<User>("users").findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw new Error("Email already exists");
  }

  const user: User = {
    id: `user-${crypto.randomUUID()}`,
    name: input.name,
    email: input.email.toLowerCase(),
    password: input.password,
    role: input.role ?? "traveler",
    avatar: input.avatar ?? input.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    createdAt: new Date().toISOString()
  };

  await db.collection<User>("users").insertOne(user);
  return user;
}

export async function getDemoUserByRole(role: Role) {
  await ensureSeeded();
  const db = await getDb();
  const user = await db.collection<User>("users").findOne({ role });
  if (user) {
    return { ...user, _id: undefined } as User;
  }

  const fallback = await db.collection<User>("users").findOne({});
  if (!fallback) {
    throw new Error("No users available");
  }

  return { ...fallback, _id: undefined } as User;
}

export async function getPartners() {
  await ensureSeeded();
  const db = await getDb();
  return notMongo(await db.collection<Partner>("partners").find({}).sort({ createdAt: -1 }).toArray());
}

export async function getPartnerById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const partner = await db.collection<Partner>("partners").findOne({ id });
  return partner ? ({ ...partner, _id: undefined } as Partner) : undefined;
}

export async function getOfferingsForPartner(partnerId: string) {
  const result = await listOfferings({ partnerId });
  return result;
}

export async function listOfferings(filters: { query?: string; mode?: TravelMode; partnerId?: string } = {}) {
  return (await listOfferingsPaged({ ...filters, page: 1, pageSize: 100 })).items;
}

export async function listOfferingsPaged(filters: { query?: string; mode?: TravelMode; partnerId?: string; page?: number; pageSize?: number } = {}): Promise<PagedResult<Offering>> {
  await ensureSeeded();
  const db = await getDb();
  const { page, pageSize, skip } = getPagination(filters);

  const query = buildRegex(filters.query);
  const mongoFilter: Filter<Offering> = {
    ...(filters.mode ? { travelMode: filters.mode } : {}),
    ...(filters.partnerId ? { partnerId: filters.partnerId } : {}),
    ...(query
      ? {
          $or: [{ title: query }, { origin: query }, { destination: query }, { bundleName: query }, { tags: query }]
        }
      : {})
  };

  const [items, total] = await Promise.all([
    db.collection<Offering>("offerings").find(mongoFilter).sort({ rating: -1, price: 1 }).skip(skip).limit(pageSize).toArray(),
    db.collection<Offering>("offerings").countDocuments(mongoFilter)
  ]);

  return { items: notMongo(items), total, page, pageSize };
}

export async function getOfferingById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const offering = await db.collection<Offering>("offerings").findOne({ id });
  return offering ? ({ ...offering, _id: undefined } as Offering) : undefined;
}

export async function getAllBookings(filters: { page?: number; pageSize?: number; userId?: string } = {}) {
  await ensureSeeded();
  const db = await getDb();
  const { page, pageSize, skip } = getPagination(filters);
  const where: Filter<Booking> = filters.userId ? { userId: filters.userId } : {};

  const [items, total] = await Promise.all([
    db.collection<Booking>("bookings").find(where).sort({ createdAt: -1 }).skip(skip).limit(pageSize).toArray(),
    db.collection<Booking>("bookings").countDocuments(where)
  ]);

  return { items: notMongo(items), total, page, pageSize };
}

export async function getBookingsForUser(userId: string) {
  return (await getAllBookings({ userId, page: 1, pageSize: 100 })).items;
}

export async function getBookingById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const booking = await db.collection<Booking>("bookings").findOne({ id });
  return booking ? ({ ...booking, _id: undefined } as Booking) : undefined;
}

export async function getAllSessions(filters: { page?: number; pageSize?: number; userId?: string; status?: SessionStatus } = {}) {
  await ensureSeeded();
  const db = await getDb();
  const { page, pageSize, skip } = getPagination(filters);
  const where: Filter<OttSession> = {
    ...(filters.userId ? { userId: filters.userId } : {}),
    ...(filters.status ? { status: filters.status } : {})
  };

  const [items, total] = await Promise.all([
    db.collection<OttSession>("sessions").find(where).sort({ startedAt: -1 }).skip(skip).limit(pageSize).toArray(),
    db.collection<OttSession>("sessions").countDocuments(where)
  ]);

  return { items: notMongo(items), total, page, pageSize };
}

export async function getSessionById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const session = await db.collection<OttSession>("sessions").findOne({ id });
  return session ? ({ ...session, _id: undefined } as OttSession) : undefined;
}

export async function getSessionsForUser(userId: string) {
  return (await getAllSessions({ userId, page: 1, pageSize: 100 })).items;
}

export async function getActiveSessions() {
  return (await getAllSessions({ status: "active", page: 1, pageSize: 100 })).items;
}

export async function getSessionForBooking(bookingId: string) {
  await ensureSeeded();
  const db = await getDb();
  const session = await db.collection<OttSession>("sessions").findOne({ bookingId });
  return session ? ({ ...session, _id: undefined } as OttSession) : undefined;
}

export async function getContentById(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const item = await db.collection<ContentItem>("content").findOne({ id });
  return item ? ({ ...item, _id: undefined } as ContentItem) : undefined;
}

export async function listContent(filters: { query?: string; partnerId?: string; page?: number; pageSize?: number } = {}) {
  await ensureSeeded();
  const db = await getDb();
  const { page, pageSize, skip } = getPagination(filters);
  const query = buildRegex(filters.query);
  const where: Filter<ContentItem> = {
    ...(filters.partnerId ? { partnerId: filters.partnerId } : {}),
    ...(query ? { $or: [{ title: query }, { genre: query }, { description: query }, { type: query }] } : {})
  };

  const [items, total] = await Promise.all([
    db.collection<ContentItem>("content").find(where).sort({ createdAt: -1 }).skip(skip).limit(pageSize).toArray(),
    db.collection<ContentItem>("content").countDocuments(where)
  ]);

  return { items: notMongo(items), total, page, pageSize };
}

export async function searchContent(query = "") {
  return (await listContent({ query, page: 1, pageSize: 100 })).items;
}

export async function listTestimonials() {
  await ensureSeeded();
  const db = await getDb();
  return notMongo(await db.collection<Testimonial>("testimonials").find({}).toArray());
}

export async function getAnalytics() {
  await ensureSeeded();
  const db = await getDb();

  const [totalBookings, activeSessions, totalRevenueAggregate, travelerCount, partnerCount] = await Promise.all([
    db.collection<Booking>("bookings").countDocuments(),
    db.collection<OttSession>("sessions").countDocuments({ status: "active" }),
    db.collection<Booking>("bookings").aggregate<{ value: number }>([{ $group: { _id: null, value: { $sum: "$total" } } }]).toArray(),
    db.collection<User>("users").countDocuments({ role: "traveler" }),
    db.collection<Partner>("partners").countDocuments()
  ]);

  return {
    totalBookings,
    activeSessions,
    totalRevenue: totalRevenueAggregate[0]?.value ?? 0,
    travelerCount,
    partnerCount
  };
}

export async function createPartner(input: {
  ownerUserId: string;
  name: string;
  payoutAccount: string;
  commissionRate: number;
  status?: "active" | "pending";
}) {
  await ensureSeeded();
  const db = await getDb();

  const partner: Partner = {
    id: `partner-${crypto.randomUUID()}`,
    ownerUserId: input.ownerUserId,
    name: input.name,
    status: input.status ?? "pending",
    offeringCount: 0,
    payoutAccount: input.payoutAccount,
    commissionRate: input.commissionRate,
    createdAt: new Date().toISOString()
  };

  await db.collection<Partner>("partners").insertOne(partner);
  return partner;
}

export async function updatePartner(id: string, input: Partial<Pick<Partner, "name" | "status" | "payoutAccount" | "commissionRate">>) {
  await ensureSeeded();
  const db = await getDb();

  const result = await db.collection<Partner>("partners").findOneAndUpdate(
    { id },
    {
      $set: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(input.payoutAccount ? { payoutAccount: input.payoutAccount } : {}),
        ...(typeof input.commissionRate === "number" ? { commissionRate: input.commissionRate } : {})
      }
    },
    { returnDocument: "after" }
  );

  if (!result) {
    throw new Error("Partner not found");
  }

  return { ...result, _id: undefined } as Partner;
}

export async function deletePartner(id: string) {
  await ensureSeeded();
  const db = await getDb();

  const partner = await db.collection<Partner>("partners").findOne({ id });
  if (!partner) {
    throw new Error("Partner not found");
  }

  await Promise.all([
    db.collection<Partner>("partners").deleteOne({ id }),
    db.collection<Offering>("offerings").deleteMany({ partnerId: id }),
    db.collection<ContentItem>("content").deleteMany({ partnerId: id })
  ]);

  return { ok: true };
}

export async function createOffering(input: {
  partnerId: string;
  title: string;
  travelMode: TravelMode;
  origin: string;
  destination: string;
  departure: string;
  duration: string;
  price: number;
  rating: number;
  availableSeats: number;
  tags: string[];
  bundleName: string;
  includesOttHours: number;
}) {
  await ensureSeeded();
  const db = await getDb();

  const partner = await getPartnerById(input.partnerId);
  if (!partner) {
    throw new Error("Partner not found");
  }

  const offering: Offering = {
    id: `offering-${crypto.randomUUID()}`,
    ...input,
    createdAt: new Date().toISOString()
  };

  await Promise.all([
    db.collection<Offering>("offerings").insertOne(offering),
    db.collection<Partner>("partners").updateOne({ id: input.partnerId }, { $inc: { offeringCount: 1 } })
  ]);

  return offering;
}

export async function updateOffering(
  id: string,
  input: Partial<Pick<Offering, "title" | "travelMode" | "origin" | "destination" | "departure" | "duration" | "price" | "rating" | "availableSeats" | "tags" | "bundleName" | "includesOttHours">>
) {
  await ensureSeeded();
  const db = await getDb();

  const result = await db.collection<Offering>("offerings").findOneAndUpdate(
    { id },
    {
      $set: {
        ...(input.title ? { title: input.title } : {}),
        ...(input.travelMode ? { travelMode: input.travelMode } : {}),
        ...(input.origin ? { origin: input.origin } : {}),
        ...(input.destination ? { destination: input.destination } : {}),
        ...(input.departure ? { departure: input.departure } : {}),
        ...(input.duration ? { duration: input.duration } : {}),
        ...(typeof input.price === "number" ? { price: input.price } : {}),
        ...(typeof input.rating === "number" ? { rating: input.rating } : {}),
        ...(typeof input.availableSeats === "number" ? { availableSeats: input.availableSeats } : {}),
        ...(input.tags ? { tags: input.tags } : {}),
        ...(input.bundleName ? { bundleName: input.bundleName } : {}),
        ...(typeof input.includesOttHours === "number" ? { includesOttHours: input.includesOttHours } : {})
      }
    },
    { returnDocument: "after" }
  );

  if (!result) {
    throw new Error("Offering not found");
  }

  return { ...result, _id: undefined } as Offering;
}

export async function deleteOffering(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const offering = await getOfferingById(id);
  if (!offering) {
    throw new Error("Offering not found");
  }

  await Promise.all([
    db.collection<Offering>("offerings").deleteOne({ id }),
    db.collection<Partner>("partners").updateOne({ id: offering.partnerId }, { $inc: { offeringCount: -1 } })
  ]);

  return { ok: true };
}

export async function createContentItem(input: {
  title: string;
  genre: string;
  type: ContentItem["type"];
  duration: string;
  maturityRating: string;
  description: string;
  partnerId: string;
}) {
  await ensureSeeded();
  const db = await getDb();

  const partner = await getPartnerById(input.partnerId);
  if (!partner) {
    throw new Error("Partner not found");
  }

  const item: ContentItem = {
    id: `content-${crypto.randomUUID()}`,
    ...input,
    createdAt: new Date().toISOString()
  };

  await db.collection<ContentItem>("content").insertOne(item);
  return item;
}

export async function updateContentItem(
  id: string,
  input: Partial<Pick<ContentItem, "title" | "genre" | "type" | "duration" | "maturityRating" | "description">>
) {
  await ensureSeeded();
  const db = await getDb();

  const result = await db.collection<ContentItem>("content").findOneAndUpdate(
    { id },
    {
      $set: {
        ...(input.title ? { title: input.title } : {}),
        ...(input.genre ? { genre: input.genre } : {}),
        ...(input.type ? { type: input.type } : {}),
        ...(input.duration ? { duration: input.duration } : {}),
        ...(input.maturityRating ? { maturityRating: input.maturityRating } : {}),
        ...(input.description ? { description: input.description } : {})
      }
    },
    { returnDocument: "after" }
  );

  if (!result) {
    throw new Error("Content not found");
  }

  return { ...result, _id: undefined } as ContentItem;
}

export async function deleteContentItem(id: string) {
  await ensureSeeded();
  const db = await getDb();
  const result = await db.collection<ContentItem>("content").deleteOne({ id });
  if (!result.deletedCount) {
    throw new Error("Content not found");
  }

  return { ok: true };
}

export async function createSession(input: { bookingId: string; userId: string; hours: number; topUpMinutes: number }) {
  await ensureSeeded();
  const db = await getDb();

  const now = new Date();
  const session: OttSession = {
    id: `session-${crypto.randomUUID()}`,
    userId: input.userId,
    bookingId: input.bookingId,
    contentLimit: Math.max(60, input.hours * 60),
    contentUsed: 0,
    startedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + input.hours * 60 * 60 * 1000 + input.topUpMinutes * 60_000).toISOString(),
    status: "active",
    topUpMinutes: input.topUpMinutes
  };

  await db.collection<OttSession>("sessions").insertOne(session);
  return session;
}

export async function extendSession(sessionId: string, minutes: number) {
  await ensureSeeded();
  const db = await getDb();

  const session = await getSessionById(sessionId);
  if (!session) {
    throw new Error("Session not found");
  }

  const updated = await db.collection<OttSession>("sessions").findOneAndUpdate(
    { id: sessionId },
    {
      $set: {
        expiresAt: new Date(new Date(session.expiresAt).getTime() + minutes * 60_000).toISOString(),
        status: "active"
      },
      $inc: {
        topUpMinutes: minutes,
        contentLimit: minutes
      }
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    throw new Error("Session not found");
  }

  return { ...updated, _id: undefined } as OttSession;
}

export async function createBooking(input: { userId: string; offeringId: string; travelDate: string; passengers: number }) {
  await ensureSeeded();
  const db = await getDb();

  const offering = await getOfferingById(input.offeringId);
  if (!offering) {
    throw new Error("Offering not found");
  }

  if (offering.availableSeats < input.passengers) {
    throw new Error("Not enough seats available");
  }

  const seatUpdate = await db.collection<Offering>("offerings").updateOne(
    { id: input.offeringId, availableSeats: { $gte: input.passengers } },
    { $inc: { availableSeats: -input.passengers } }
  );

  if (!seatUpdate.modifiedCount) {
    throw new Error("Not enough seats available");
  }

  const booking: Booking = {
    id: `booking-${crypto.randomUUID()}`,
    userId: input.userId,
    offeringId: input.offeringId,
    bookingReference: formatBookingReference(),
    travelDate: input.travelDate,
    passengers: input.passengers,
    total: offering.price * input.passengers,
    status: "confirmed",
    createdAt: new Date().toISOString()
  };

  await db.collection<Booking>("bookings").insertOne(booking);

  const session = await createSession({
    bookingId: booking.id,
    userId: input.userId,
    hours: offering.includesOttHours,
    topUpMinutes: 0
  });

  await db.collection<Booking>("bookings").updateOne({ id: booking.id }, { $set: { sessionId: session.id } });
  booking.sessionId = session.id;

  return { booking, session };
}

export async function updateBooking(id: string, input: Partial<Pick<Booking, "travelDate" | "passengers" | "status">>) {
  await ensureSeeded();
  const db = await getDb();

  const result = await db.collection<Booking>("bookings").findOneAndUpdate(
    { id },
    {
      $set: {
        ...(input.travelDate ? { travelDate: input.travelDate } : {}),
        ...(typeof input.passengers === "number" ? { passengers: input.passengers } : {}),
        ...(input.status ? { status: input.status } : {})
      }
    },
    { returnDocument: "after" }
  );

  if (!result) {
    throw new Error("Booking not found");
  }

  return { ...result, _id: undefined } as Booking;
}

export async function deleteBooking(id: string) {
  await ensureSeeded();
  const db = await getDb();

  const booking = await getBookingById(id);
  if (!booking) {
    throw new Error("Booking not found");
  }

  await Promise.all([
    db.collection<Booking>("bookings").deleteOne({ id }),
    booking.sessionId ? db.collection<OttSession>("sessions").deleteOne({ id: booking.sessionId }) : Promise.resolve()
  ]);

  return { ok: true };
}

export async function verifyUserCredentials(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user || user.password !== password) {
    return null;
  }

  return user;
}

export async function getExpiredSessions() {
  return (await getAllSessions({ status: "expired", page: 1, pageSize: 100 })).items;
}

export async function getSessionSort(sort: Sort = { startedAt: -1 }) {
  await ensureSeeded();
  const db = await getDb();
  return notMongo(await db.collection<OttSession>("sessions").find({}).sort(sort).toArray());
}
