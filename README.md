# Nathkrupa Travels

Production-oriented MERN travel booking and management platform.

## Structure

- `client` - React/Vite customer and admin frontend
- `server` - Express/Mongoose REST API

## Local setup

1. Copy `server/.env.example` to `server/.env`.
2. Copy `client/.env.example` to `client/.env`.
3. Install dependencies with `npm install`.
4. Run `npm run dev`.

The repository does not contain production credentials or MongoDB data.

See `DEPLOYMENT.md` for Vercel setup. The platform uses MongoDB-backed package inventory,
seat reservations, authenticated customer accounts and server-verified payment workflows.
