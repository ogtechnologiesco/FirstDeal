import serverless from 'serverless-http';
import { createApp } from '../../server/app.ts';
import { connectDb } from '../../server/db.ts';

type NetlifyEvent = Parameters<ReturnType<typeof serverless>>[0];
type NetlifyContext = Parameters<ReturnType<typeof serverless>>[1];

let handlerPromise: Promise<ReturnType<typeof serverless>> | null = null;

export const handler = async (event: NetlifyEvent, context: NetlifyContext) => {
  handlerPromise ??= connectDb().then((db) => serverless(createApp(db)));
  return (await handlerPromise)(event, context);
};
