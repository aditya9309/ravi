# Nathkrupa Travels Deployment

## Database and credentials

Create a MongoDB Atlas database and configure the `server/.env` values locally.
Never place backend secrets in `client` environment variables.

## Vercel frontend

Create a Vercel project with root directory `client`.

- Build command: `npm run build`
- Output directory: `dist`
- `VITE_API_URL`: exact public backend API origin, for example `https://api-name.vercel.app/api/v1`

## Vercel backend

Create a separate Vercel project with root directory `server`.

- `server/api/index.js` exports the serverless Express handler.
- Configure `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and exact frontend origin in `CLIENT_URL`.
- Configure SMTP and Razorpay variables only from trusted credentials.
- Keep Razorpay and SMTP integrations test/manual until live credentials are verified.

Do not deploy until the Atlas database, CORS origin allowlist and environment variables have been reviewed.
