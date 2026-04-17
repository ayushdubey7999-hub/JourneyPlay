import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB ?? "journeyplay";
const memoryMongoVersion = process.env.MONGODB_MEMORY_VERSION ?? "7.0.14";

const demoNow = new Date("2026-04-16T10:00:00.000Z");
const minutesFrom = (base, minutes) => new Date(base.getTime() + minutes * 60_000).toISOString();

const seed = {
  users: [
    { id: "user-traveler", name: "Ava Stone", email: "ava@journeyplay.com", role: "traveler", avatar: "AS", password: "demo123", createdAt: new Date().toISOString() },
    { id: "user-partner", name: "Milo Chen", email: "milo@alpinerail.example", role: "partner", avatar: "MC", password: "demo123", createdAt: new Date().toISOString() },
    { id: "user-admin", name: "Jordan Patel", email: "admin@journeyplay.com", role: "admin", avatar: "JP", password: "demo123", createdAt: new Date().toISOString() }
  ],
  partners: [
    { id: "partner-alpine", name: "Alpine Rail", ownerUserId: "user-partner", status: "active", offeringCount: 2, payoutAccount: "acct_alpine_01", commissionRate: 8, createdAt: new Date().toISOString() },
    { id: "partner-sunline", name: "Sunline Coaches", ownerUserId: "user-admin", status: "pending", offeringCount: 1, payoutAccount: "acct_sunline_01", commissionRate: 11, createdAt: new Date().toISOString() }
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
      createdAt: new Date().toISOString()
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
      createdAt: new Date().toISOString()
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
      createdAt: new Date().toISOString()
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
      createdAt: new Date().toISOString()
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
      createdAt: new Date().toISOString()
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
      createdAt: new Date().toISOString()
    }
  ],
  testimonials: [
    { id: "testimonial-1", name: "Rhea N.", role: "Frequent traveler", quote: "The booking and OTT bundle felt like one product instead of two disconnected systems." },
    { id: "testimonial-2", name: "Devon M.", role: "Partner operator", quote: "The partner dashboard makes offerings and payout settings easy to explain to our team." },
    { id: "testimonial-3", name: "Casey L.", role: "Platform admin", quote: "Session allocation is visible enough that support can resolve issues without digging through logs." }
  ]
};

async function main() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
  } catch {
    try {
      const { MongoMemoryServer } = await import("mongodb-memory-server-core");
      const memoryServer = await MongoMemoryServer.create({
        binary: { version: memoryMongoVersion }
      });
      const fallbackClient = new MongoClient(memoryServer.getUri());
      await fallbackClient.connect();

      await runSeed(fallbackClient);
      await fallbackClient.close();
      return;
    } catch (fallbackError) {
      const reason = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
      throw new Error(`Unable to connect to MongoDB at ${uri} and failed to start memory fallback: ${reason}`);
    }
  }

  await runSeed(client);
  await client.close();
}

async function runSeed(client) {
  const db = client.db(dbName);
  await Promise.all([
    db.collection("users").deleteMany({}),
    db.collection("partners").deleteMany({}),
    db.collection("offerings").deleteMany({}),
    db.collection("bookings").deleteMany({}),
    db.collection("sessions").deleteMany({}),
    db.collection("content").deleteMany({}),
    db.collection("testimonials").deleteMany({})
  ]);

  await Promise.all([
    db.collection("users").insertMany(seed.users),
    db.collection("partners").insertMany(seed.partners),
    db.collection("offerings").insertMany(seed.offerings),
    db.collection("bookings").insertMany(seed.bookings),
    db.collection("sessions").insertMany(seed.sessions),
    db.collection("content").insertMany(seed.content),
    db.collection("testimonials").insertMany(seed.testimonials)
  ]);

  console.log(JSON.stringify({
    users: seed.users.length,
    partners: seed.partners.length,
    offerings: seed.offerings.length,
    bookings: seed.bookings.length,
    sessions: seed.sessions.length,
    content: seed.content.length
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
