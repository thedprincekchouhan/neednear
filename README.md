# NeedNear — Collegiate Peer-to-Peer Sharing Marketplace

NeedNear is a hyper-local collegiate peer-to-peer marketplace where verified students borrow, rent, and pass along textbooks, graphing calculators, lab kits, and study gear at monitored campus safe hubs.

## Key Features

- **Campus Marketplace & Discovery**: Search and filter listings by category, sharing mode (`Free Lend`, `Low-Cost Rent`, `Pass-It-On`), condition, walking radius, and monitored campus safe hub.
- **Interactive Safe Hub Map**: Inspect CCTV-monitored pickup desks across campus with live operating hours and zone filtering.
- **Firebase Authentication**: Google Sign-In powered by Firebase Auth (`firebase-admin` server-side ID token verification on every protected API endpoint).
- **Cloud SQL (PostgreSQL) Persistence**: Full relational schema managed with Drizzle ORM (`users`, `safe_hubs`, `items`, `borrow_requests`, `drafts`, `messages`, `saved_items`, `notifications`, `encrypted_blobs`).
- **AES-256-GCM Encrypted Storage**:
  - Sensitive student vault fields (student ID codes, escrow notes) encrypted at rest.
  - Borrow request purpose notes, encrypted handoff PINs, peer chat messages, and listing drafts encrypted server-side.
  - Encrypted binary file vault (`/api/storage/upload`) supporting JPEG, PNG, WebP, and PDF uploads with SHA-256 integrity checksums.
- **Light & Dark Mode**: Persistent appearance switcher inside the Profile section with WCAG-checked palettes across all screens and interactive maps.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite
- **Backend**: Express, TypeScript (`tsx`)
- **Database**: PostgreSQL (Cloud SQL) via `pg` + Drizzle ORM
- **Auth & Security**: Firebase Authentication (`firebase` + `firebase-admin`), Node `crypto` AES-256-GCM

## Project Structure

```text
├── server.ts                  # Express server + Vite dev middleware / static prod serving
├── public/assets/images/      # Product imagery for campus listings
├── src/
│   ├── App.tsx                # Application shell, state orchestration, theme persistence
│   ├── index.css              # Tailwind v4 theme tokens & dual-theme (.dark) variables
│   ├── components/            # Modular UI screens, modals, header, and campus SVG map
│   ├── context/AuthContext.tsx
│   ├── db/                    # Drizzle config, PostgreSQL pool, schema, seeding, user vault
│   ├── lib/                   # AES-256-GCM crypto utilities, Firebase client/admin, API client
│   ├── middleware/auth.ts     # Bearer token verification middleware
│   ├── routes/api.ts          # RESTful API router (/api/*)
│   └── types/neednear.ts      # Shared TypeScript interfaces
```

## RESTful API Overview

- `GET /api/health` — Database connectivity check
- `GET /api/hubs` — List monitored campus safe hubs
- `GET /api/items`, `GET /api/items/:id`, `POST /api/items`, `POST /api/items/:id/boost` — Marketplace catalog & listing management
- `GET /api/me`, `PUT /api/me/vault` — Authenticated profile & encrypted student vault
- `POST /api/saved/:itemId` — Toggle bookmarked campus items
- `GET /api/borrows`, `POST /api/borrows`, `PATCH /api/borrows/:id` — Borrow workflow & encrypted handoff PINs
- `GET /api/lending` — Lender inventory and inbound request management
- `GET /api/drafts`, `POST /api/drafts`, `DELETE /api/drafts/:id` — Encrypted listing drafts
- `GET /api/messages`, `POST /api/messages` — Encrypted peer-to-peer chat threads
- `GET /api/storage`, `POST /api/storage/upload`, `GET /api/storage/:id`, `DELETE /api/storage/:id` — Encrypted file storage

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and configure your runtime secrets (`STORAGE_ENCRYPTION_KEY`, `GEMINI_API_KEY`, `APP_URL`, and Cloud SQL / PostgreSQL connection variables).

3. **Run in development**

   ```bash
   npm run dev
   ```

4. **Type-check & build for production**

   ```bash
   npm run lint
   npm run build
   npm start
   ```
