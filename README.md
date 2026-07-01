# TorontoDivar

A bilingual classified-ads web app for **jobs** and **housing**, built with Next.js and MongoDB. Users can browse listings, post ads, upload photos for house listings, message sellers, and leave comments — with full **Farsi / English** support and RTL layout.

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-4-38B2AC?style=flat-square&logo=tailwindcss" alt="Tailwind" />
</p>

---

## Features

### Public site
- **Home page** — browse job and house listings with filters (type, location, pagination)
- **Listing detail** — full ad view with likes, comments, and owner messaging
- **House photo slider** — image gallery on listing pages when photos are uploaded
- **Card thumbnails** — first photo shown on the home page when available
- **Language toggle** — switch between Farsi (RTL) and English (LTR) from the header; listing detail page is fully translated

### User dashboard
- Create, edit, and manage your listings
- Upload up to **10 images** per house listing (JPEG, PNG, WebP — max 5 MB each)
- View and reply to messages from interested users

### Authentication
- Sign up and sign in with username or phone number + password
- JWT stored in HTTP-only cookies
- Protected dashboard routes with auth guards

---

## Tech stack

| Layer | Tools |
|-------|-------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, MUI 7 |
| State | TanStack React Query |
| Backend | Next.js API Routes, Mongoose 9, Zod validation |
| Database | MongoDB (local or Atlas) |
| Auth | bcrypt + JWT |

> **Note:** This repo also contains legacy **poem/literature** modules from an earlier version of the project (`/poem`, `/dashboard/poems`, etc.). The main product surface is **TorontoDivar listings**.

---

## Prerequisites

- **Node.js** 20.19+ (recommended)
- **npm** (or yarn / pnpm)
- **MongoDB** — local instance **or** [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## Getting started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd projecty
npm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```env
# --- DATABASE ---
# Local MongoDB:
# MONGODB_URI=mongodb://127.0.0.1:27017/torontodivar

# MongoDB Atlas (replace with your credentials):
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/torontodivar?retryWrites=true&w=majority

# --- AUTH ---
SALT_ROUNDS=12
PRIVET_KEY=<random-64-char-hex-string>
ALGORITHM=HS256
EXPIRESIN_HOURS=24

# --- OPTIONAL: admin user for seed script ---
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
ADMIN_PHONE_NUMBER=09120000000

# --- APP ---
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_BASE_URL=
```

#### MongoDB Atlas tips

| Issue | Fix |
|-------|-----|
| `MONGODB_URI is not defined` | Ensure the line starts with `MONGODB_URI=` — not just the raw connection string |
| `querySrv ENOTFOUND _mongodb._tcp.<name>` | Password contains `@` — URL-encode it as `%40` (e.g. `pass@word` → `pass%40word`) |
| `bad auth : authentication failed` | Wrong username/password in Atlas → **Database Access** → reset password and update `.env` |
| Connection timeout | Add your IP under Atlas **Network Access** |

**Example:** if your password is `1377@Amir`, use:

```env
MONGODB_URI=mongodb+srv://myuser:1377%40Amir@cluster.mongodb.net/torontodivar?retryWrites=true&w=majority
```

Generate a secure JWT key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Seed the database

Creates default roles (USER, ADMIN, etc.) and optionally an admin account:

```bash
npm run seed
```

Expected output:

```text
Connected to MongoDB
✅ Roles seeded successfully
✅ Admin user seeded successfully
```

If admin env vars are missing, roles still seed but you can register a normal user via **Sign Up**.

### 4. Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Production build

```bash
npm run build
npm start
```

---

## Project structure

```text
src/
├── app/
│   ├── (public)/              # Public pages
│   │   ├── page.tsx           # Home — listing grid
│   │   └── listing/[listingId]/ # Listing detail + slider + i18n
│   ├── auth/                  # Sign in / sign up
│   ├── dashboard/             # User dashboard
│   │   ├── listings/          # Manage ads
│   │   └── messages/          # Inbox
│   └── api/
│       ├── listings/          # CRUD, likes, mine
│       ├── upload/            # Image upload for house ads
│       ├── comments/
│       ├── messages/
│       └── auth/
├── features/
│   └── listings/              # Listing UI (public + dashboard)
├── server/
│   ├── models/                # Mongoose models (Listing, User, …)
│   └── utils/db.ts            # MongoDB connection
├── i18n/translations.ts       # Farsi / English strings
└── contexts/LanguageContext.tsx
```

Uploaded images are stored in `public/uploads/listings/`.

---

## API reference (listings)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/listings` | List ads (`?type=`, `?location=`, `?page=`) |
| `POST` | `/api/listings` | Create ad (auth required) |
| `GET` | `/api/listings/[id]` | Get single ad |
| `PUT` | `/api/listings/[id]` | Update ad (owner only) |
| `DELETE` | `/api/listings/[id]` | Delete ad (owner only) |
| `POST` | `/api/listings/[id]/like` | Like / unlike |
| `GET` | `/api/listings/mine` | Current user's ads |
| `POST` | `/api/upload` | Upload image (auth required) |
| `GET/POST` | `/api/comments` | List / create comments |
| `GET/POST` | `/api/messages` | List / send messages |
| `POST` | `/api/auth/signIn` | Sign in |
| `POST` | `/api/auth/signUp` | Sign up |
| `GET` | `/api/auth/userInfo` | Current user |

### Listing body (create / update)

```json
{
  "title": "2-bedroom apartment for rent",
  "description": "Bright unit near subway…",
  "type": "house",
  "phoneNumber": "4165551234",
  "location": "Toronto, ON",
  "price": 2500,
  "images": ["/uploads/listings/abc.jpg"]
}
```

- `type`: `"job"` or `"house"`
- `images`: optional array of URLs (house listings only; max 10)

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run seed` | Seed roles (+ admin if env vars set) |
| `npm run lint` | Run ESLint |

---

## Troubleshooting

**Build fails on `/auth/sign-in` (Suspense)**  
Already handled — auth layout wraps `GuestGuard` in `<Suspense>`.

**Listings page is empty**  
Confirm MongoDB is connected, then create an ad from **Dashboard → New Listing** while signed in.

**Images not showing after upload**  
Restart the dev server after adding files under `public/uploads/listings/`. In production, ensure the uploads folder is writable and persisted (not wiped on redeploy).

**TypeScript build errors**  
`next.config.ts` currently sets `typescript.ignoreBuildErrors: true`. Fix type errors locally with `npx tsc --noEmit` when ready to enable strict builds.

---

## License

Private project — all rights reserved.
