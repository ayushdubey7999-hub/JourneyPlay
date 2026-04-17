CREATE TYPE "public"."role" AS ENUM ('traveler', 'partner', 'admin');
CREATE TYPE "public"."travel_mode" AS ENUM ('train', 'bus', 'hotel');
CREATE TYPE "public"."booking_status" AS ENUM ('confirmed', 'pending', 'cancelled');
CREATE TYPE "public"."session_status" AS ENUM ('active', 'expired', 'scheduled');

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "role" "role" NOT NULL,
  "avatar" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "partners" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner_user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "status" text NOT NULL,
  "offering_count" integer DEFAULT 0 NOT NULL,
  "payout_account" text NOT NULL,
  "commission_rate" numeric(5, 2) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "offerings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "partner_id" uuid NOT NULL REFERENCES "partners"("id") ON DELETE cascade,
  "title" text NOT NULL,
  "travel_mode" "travel_mode" NOT NULL,
  "origin" text NOT NULL,
  "destination" text NOT NULL,
  "departure" text NOT NULL,
  "duration" text NOT NULL,
  "price" numeric(10, 2) NOT NULL,
  "rating" numeric(3, 2) NOT NULL,
  "available_seats" integer NOT NULL,
  "tags" jsonb NOT NULL,
  "bundle_name" text NOT NULL,
  "includes_ott_hours" integer NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "bookings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "offering_id" uuid NOT NULL REFERENCES "offerings"("id") ON DELETE restrict,
  "booking_reference" text NOT NULL UNIQUE,
  "travel_date" text NOT NULL,
  "passengers" integer NOT NULL,
  "total" numeric(10, 2) NOT NULL,
  "status" "booking_status" DEFAULT 'pending' NOT NULL,
  "session_id" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "booking_id" uuid NOT NULL REFERENCES "bookings"("id") ON DELETE cascade,
  "content_limit" integer NOT NULL,
  "content_used" integer DEFAULT 0 NOT NULL,
  "started_at" timestamp with time zone DEFAULT now() NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "status" "session_status" DEFAULT 'active' NOT NULL,
  "top_up_minutes" integer DEFAULT 0 NOT NULL
);

CREATE TABLE "content" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "genre" text NOT NULL,
  "type" text NOT NULL,
  "duration" text NOT NULL,
  "maturity_rating" text NOT NULL,
  "description" text NOT NULL,
  "partner_id" uuid NOT NULL REFERENCES "partners"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);