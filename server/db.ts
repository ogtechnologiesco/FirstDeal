import { MongoClient, type Db } from 'mongodb';
import { SEED_CHALLENGES, SEED_PILOTS } from '../src/data.ts';
import type { Challenge, Pilot } from '../src/types.ts';

export const DB_NAME = 'firstdeal';
export const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;

let dbPromise: Promise<Db> | null = null;

// Cached across invocations — serverless functions reuse the module between calls.
export function connectDb(): Promise<Db> {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set');
  }
  dbPromise ??= (async () => {
    const client = new MongoClient(process.env.MONGODB_URI as string);
    await client.connect();
    const db = client.db(DB_NAME);
    await seed(db);
    return db;
  })();
  return dbPromise;
}

async function seed(db: Db): Promise<void> {
  const challenges = db.collection<Challenge>('challenges');
  const pilots = db.collection<Pilot>('pilots');
  await db
    .collection('sessions')
    .createIndex({ createdAt: 1 }, { expireAfterSeconds: SESSION_TTL_MS / 1000 });
  if ((await challenges.countDocuments()) === 0) {
    await challenges.insertMany(SEED_CHALLENGES as Challenge[]);
    console.log(`Seeded ${SEED_CHALLENGES.length} challenges`);
  }
  if ((await pilots.countDocuments()) === 0) {
    await pilots.insertMany(SEED_PILOTS as Pilot[]);
    console.log(`Seeded ${SEED_PILOTS.length} pilots`);
  }
}
