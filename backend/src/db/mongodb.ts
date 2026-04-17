import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB ?? "journeyplay";
const useMemoryFallback = process.env.MONGODB_MEMORY_FALLBACK !== "false";
const allowMemoryFallback = useMemoryFallback && (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test");
const memoryMongoVersion = process.env.MONGODB_MEMORY_VERSION ?? "7.0.14";

declare global {
  // eslint-disable-next-line no-var
  var __journeyplayMongoClientPromise: Promise<MongoClient> | undefined;
}

async function createClientPromise() {
  const client = new MongoClient(uri);

  try {
    return await client.connect();
  } catch (primaryError) {
    if (!allowMemoryFallback) {
      throw primaryError;
    }

    try {
      const { MongoMemoryServer } = await import("mongodb-memory-server-core");
      console.warn("MongoDB not reachable at configured URI; starting local memory fallback for development.");
      const memoryServer = await MongoMemoryServer.create({
        binary: { version: memoryMongoVersion }
      });
      const fallbackClient = new MongoClient(memoryServer.getUri());
      return await fallbackClient.connect();
    } catch (fallbackError) {
      const reason = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
      throw new Error(`Unable to connect to MongoDB at ${uri} and failed to start memory fallback: ${reason}`);
    }
  }
}

const clientPromise = globalThis.__journeyplayMongoClientPromise ?? createClientPromise();

if (process.env.NODE_ENV !== "production") {
  globalThis.__journeyplayMongoClientPromise = clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}
