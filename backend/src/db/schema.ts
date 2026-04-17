import { integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["traveler", "partner", "admin"]);
export const travelModeEnum = pgEnum("travel_mode", ["train", "bus", "hotel"]);
export const bookingStatusEnum = pgEnum("booking_status", ["confirmed", "pending", "cancelled"]);
export const sessionStatusEnum = pgEnum("session_status", ["active", "expired", "scheduled"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: roleEnum("role").notNull(),
  avatar: text("avatar").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const partners = pgTable("partners", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerUserId: uuid("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  status: text("status").notNull(),
  offeringCount: integer("offering_count").notNull().default(0),
  payoutAccount: text("payout_account").notNull(),
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const offerings = pgTable("offerings", {
  id: uuid("id").defaultRandom().primaryKey(),
  partnerId: uuid("partner_id").notNull().references(() => partners.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  travelMode: travelModeEnum("travel_mode").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  departure: text("departure").notNull(),
  duration: text("duration").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  rating: numeric("rating", { precision: 3, scale: 2 }).notNull(),
  availableSeats: integer("available_seats").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull(),
  bundleName: text("bundle_name").notNull(),
  includesOttHours: integer("includes_ott_hours").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const bookings = pgTable("bookings", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  offeringId: uuid("offering_id").notNull().references(() => offerings.id, { onDelete: "restrict" }),
  bookingReference: text("booking_reference").notNull().unique(),
  travelDate: text("travel_date").notNull(),
  passengers: integer("passengers").notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  status: bookingStatusEnum("status").notNull().default("pending"),
  sessionId: uuid("session_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  contentLimit: integer("content_limit").notNull(),
  contentUsed: integer("content_used").notNull().default(0),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  status: sessionStatusEnum("status").notNull().default("active"),
  topUpMinutes: integer("top_up_minutes").notNull().default(0)
});

export const content = pgTable("content", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  genre: text("genre").notNull(),
  type: text("type").notNull(),
  duration: text("duration").notNull(),
  maturityRating: text("maturity_rating").notNull(),
  description: text("description").notNull(),
  partnerId: uuid("partner_id").notNull().references(() => partners.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});