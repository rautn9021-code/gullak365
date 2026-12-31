# Gullak365
React + TypeScript PWA (`client/`), Express + TypeScript API (`server/`), MySQL with Knex migrations. Node 20+.

## Setup
    npm install
    cp server/.env.example server/.env
    npm run migrate
    npm run dev        # http://localhost:5173

## Test and production
    npm test           # needs the database; use a local one, not production
    npm run build
    npm start          # serves app and API on PORT

Schema changes: add a new file in `server/migrations/`; never edit one that has run.
