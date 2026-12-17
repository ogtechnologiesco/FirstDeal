import { createApp } from './app.ts';
import { connectDb, DB_NAME } from './db.ts';

const PORT = Number(process.env.PORT ?? 3001);

let db;
try {
  db = await connectDb();
} catch {
  console.error(
    'MONGODB_URI is not set. Run with: npm run server (loads ../atlas-credentials.env)',
  );
  process.exit(1);
}

createApp(db).listen(PORT, () => {
  console.log(`FirstDeal API on http://localhost:${PORT} (db: ${DB_NAME})`);
});
