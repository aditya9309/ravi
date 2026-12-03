import app, { connectDatabase } from '../app.js';

let connectionPromise;

export default async function handler(request, response) {
  if (!connectionPromise) {
    connectionPromise = connectDatabase();
  }
  await connectionPromise;
  return app(request, response);
}
