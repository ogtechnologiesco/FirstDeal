import express from 'express';
import cookieParser from 'cookie-parser';
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { MongoClient, type Db } from 'mongodb';
import { SEED_CHALLENGES, SEED_PILOTS } from '../src/data.ts';
import type { Application, Challenge, Pilot, User } from '../src/types.ts';

const PORT = Number(process.env.PORT ?? 3001);
const DB_NAME = 'firstdeal';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
const SESSION_COOKIE = 'fd_session';
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;

const CHALLENGE_STATUSES = ['pending', 'open', 'in-pilot', 'closed'] as const;

interface Session {
  token: string;
  userId: string;
  createdAt: Date;
}

if (!process.env.MONGODB_URI) {
  console.error(
    'MONGODB_URI is not set. Run with: npm run server (loads ../atlas-credentials.env)',
  );
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db: Db = client.db(DB_NAME);

const challenges = db.collection<Challenge>('challenges');
const applications = db.collection<Application>('applications');
const pilots = db.collection<Pilot>('pilots');
const users = db.collection<User>('users');
const sessions = db.collection<Session>('sessions');
await sessions.createIndex(
  { createdAt: 1 },
  { expireAfterSeconds: SESSION_TTL_MS / 1000 },
);

const googleClient = GOOGLE_CLIENT_ID
  ? new OAuth2Client(GOOGLE_CLIENT_ID)
  : null;
if (!googleClient) {
  console.warn('GOOGLE_CLIENT_ID not set — Google sign-in is disabled');
}

if ((await challenges.countDocuments()) === 0) {
  await challenges.insertMany(SEED_CHALLENGES as Challenge[]);
  console.log(`Seeded ${SEED_CHALLENGES.length} challenges`);
}
if ((await pilots.countDocuments()) === 0) {
  await pilots.insertMany(SEED_PILOTS as Pilot[]);
  console.log(`Seeded ${SEED_PILOTS.length} pilots`);
}

const app = express();
app.use(express.json());
app.use(cookieParser());

async function currentUser(req: express.Request): Promise<User | null> {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  const session = await sessions.findOne({ token });
  if (!session) return null;
  return users.findOne({ id: session.userId });
}

function isAdmin(user: User): boolean {
  return !!user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
}

function toMe(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    picture: user.picture,
    displayName: user.displayName,
    role: user.role,
    bio: user.bio,
    isAdmin: isAdmin(user),
  };
}

async function requireAdmin(
  req: express.Request,
  res: express.Response,
): Promise<User | null> {
  const user = await currentUser(req);
  if (!user || !isAdmin(user)) {
    res.status(403).json({ error: 'Admins only' });
    return null;
  }
  return user;
}

app.get('/api/config', (_req, res) => {
  res.json({ googleClientId: GOOGLE_CLIENT_ID ?? null });
});

app.post('/api/auth/google', async (req, res) => {
  if (!googleClient || !GOOGLE_CLIENT_ID) {
    res.status(503).json({ error: 'Google sign-in is not configured' });
    return;
  }
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: String(req.body.credential),
      audience: GOOGLE_CLIENT_ID,
    });
    const p = ticket.getPayload()!;
    const id = `g-${p.sub}`;
    const user: User = {
      id,
      googleId: p.sub,
      email: p.email,
      name: p.name,
      picture: p.picture,
    };
    await users.updateOne(
      { id },
      { $set: user },
      { upsert: true },
    );
    const token = crypto.randomUUID();
    await sessions.insertOne({ token, userId: id, createdAt: new Date() });
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: SESSION_TTL_MS,
    });
    res.json(toMe(user));
  } catch {
    res.status(401).json({ error: 'Invalid Google credential' });
  }
});

app.get('/api/me', async (req, res) => {
  const user = await currentUser(req);
  if (!user) {
    res.status(401).json({ error: 'Not signed in' });
    return;
  }
  res.json(toMe(user));
});

app.patch('/api/me', async (req, res) => {
  const user = await currentUser(req);
  if (!user) {
    res.status(401).json({ error: 'Not signed in' });
    return;
  }
  const patch: Partial<User> = {};
  if (typeof req.body.displayName === 'string') {
    patch.displayName = req.body.displayName.slice(0, 80);
  }
  if (['founder', 'company'].includes(req.body.role)) patch.role = req.body.role;
  if (typeof req.body.bio === 'string') patch.bio = req.body.bio.slice(0, 1000);
  if (Object.keys(patch).length) {
    await users.updateOne({ id: user.id }, { $set: patch });
  }
  res.json(toMe({ ...user, ...patch }));
});

app.post('/api/auth/logout', async (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) await sessions.deleteOne({ token });
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

app.get('/api/state', async (req, res) => {
  const user = await currentUser(req);
  const [c, a, p] = await Promise.all([
    challenges.find().toArray(),
    applications.find(user ? { userId: user.id } : { userId: '__none__' }).toArray(),
    pilots.find().toArray(),
  ]);
  res.json({ challenges: c, applications: a, pilots: p });
});

app.post('/api/challenges', async (req, res) => {
  const user = await currentUser(req);
  const challenge: Challenge = {
    ...req.body,
    userId: user?.id,
    id: `ch-${Date.now().toString(36)}`,
    postedDaysAgo: 0,
    status: 'pending',
    applicants: 0,
  };
  await challenges.insertOne(challenge);
  res.status(201).json(challenge);
});

app.post('/api/applications', async (req, res) => {
  const user = await currentUser(req);
  const application: Application = {
    ...req.body,
    userId: user?.id,
    id: `app-${Date.now().toString(36)}`,
    submittedAt: new Date().toISOString(),
  };
  await applications.insertOne(application);
  await challenges.updateOne(
    { id: application.challengeId },
    { $inc: { applicants: 1 } },
  );
  res.status(201).json(application);
});

app.get('/api/admin/applications', async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  res.json(await applications.find().toArray());
});

app.patch('/api/admin/challenges/:id', async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  if (!CHALLENGE_STATUSES.includes(req.body.status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }
  const r = await challenges.updateOne(
    { id: req.params.id },
    { $set: { status: req.body.status } },
  );
  if (!r.matchedCount) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/admin/challenges/:id', async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const r = await challenges.deleteOne({ id: req.params.id });
  if (!r.deletedCount) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }
  await applications.deleteMany({ challengeId: req.params.id });
  res.json({ ok: true });
});

app.delete('/api/admin/applications/:id', async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const app = await applications.findOneAndDelete({ id: req.params.id });
  if (!app) {
    res.status(404).json({ error: 'Application not found' });
    return;
  }
  await challenges.updateOne(
    { id: app.challengeId, applicants: { $gt: 0 } },
    { $inc: { applicants: -1 } },
  );
  res.json({ ok: true });
});

app.post('/api/pilots/:id/milestones/:index/toggle', async (req, res) => {
  const { id, index } = req.params;
  const pilot = await pilots.findOne({ id });
  const i = Number(index);
  if (!pilot || !pilot.milestones[i]) {
    res.status(404).json({ error: 'Pilot or milestone not found' });
    return;
  }
  const done = !pilot.milestones[i].done;
  await pilots.updateOne({ id }, { $set: { [`milestones.${i}.done`]: done } });
  res.json({ ...pilot, milestones: pilot.milestones.map((m, j) => (j === i ? { ...m, done } : m)) });
});

app.listen(PORT, () => {
  console.log(`FirstDeal API on http://localhost:${PORT} (db: ${DB_NAME})`);
});
