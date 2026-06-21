# ⚡ Spark — Creator × Brand Marketplace

A full-stack marketplace connecting content creators with small businesses for brand deals.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native (Expo) |
| Backend API | Node.js + Express |
| Database | MongoDB (Mongoose) |
| Real-time Chat | Firebase Realtime Database |
| Payments | Stripe |
| Auth | JWT + bcrypt |

---

## Project Structure

```
Spark/
├── backend/          # Node.js API
│   ├── config/       # DB, Firebase, Stripe config
│   ├── middleware/   # Auth, role guards
│   ├── models/       # MongoDB schemas
│   ├── routes/       # REST API endpoints
│   └── services/     # Matching algorithm, notifications
└── mobile/           # React Native app (Expo)
    └── src/
        ├── constants/   # Colors (black/white/orange), theme
        ├── context/     # Auth state management
        ├── navigation/  # Creator / Brand / Admin navigators
        ├── screens/     # All app screens
        └── services/    # API client, Firebase, Stripe
```

---

## Features

### User Types
- **Creators** — subscribe at $1/mo (3 months) then $35/mo
- **Brands** — free forever; must have a website to register
- **Admins** — full moderation dashboard

### Matching System
Scores creator↔brand compatibility on:
- Niche alignment (up to 40 pts)
- Follower/audience size (up to 30 pts)  
- Engagement rate (up to 20 pts)
- Rating bonus (up to 10 pts)

### Deal Flow
```
Creator sends request → Brand reviews → Negotiation →
Pending approval → Brand approves → Creator delivers →
Brand reviews → Completed → Both parties rate
```

### Payments
- Stripe subscriptions for creators only
- Intro: $1/month × 3 months → $35/month
- Brands are always free
- Webhook handles status updates automatically

### Real-time Chat
- Firebase Realtime Database powers all messaging
- Typing indicators
- Room authorization via backend API

### Dispute Resolution
- Users file disputes with evidence
- Deal is paused automatically
- Admin reviews and resolves via admin dashboard

### Reputation
- 1–5 star ratings across 4 categories post-deal
- Reviews earn loyalty points
- Scores affect matching algorithm

---

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# Fill in MongoDB, Stripe, Firebase credentials
npm install
npm run dev
```

### Mobile

```bash
cd mobile
cp .env.example .env.local
# Fill in API URL, Stripe publishable key, Firebase config
npm install
npx expo start
```

### Environment Variables

**Backend** (`.env`):
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Random secret for JWT signing
- `STRIPE_SECRET_KEY` — Stripe secret key (sk_test_...)
- `STRIPE_WEBHOOK_SECRET` — From Stripe dashboard
- `FIREBASE_PROJECT_ID`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`

**Mobile** (`.env.local`):
- `EXPO_PUBLIC_API_URL` — Backend URL
- `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key (pk_test_...)
- `EXPO_PUBLIC_FIREBASE_*` — Firebase web config values

---

## API Endpoints

| Route | Description |
|-------|-------------|
| `POST /api/auth/register` | Create account (creator or brand) |
| `POST /api/auth/login` | Login |
| `POST /api/auth/complete-onboarding` | Finish profile setup |
| `GET /api/users/creators` | Browse creators (brands) |
| `GET /api/users/brands` | Browse brands (creators, subscription required) |
| `GET /api/matches` | Get matches for current user |
| `POST /api/matches/request` | Send connection request |
| `POST /api/matches/:id/respond` | Accept/reject a match |
| `GET /api/deals` | Get user's deals |
| `POST /api/deals` | Creator initiates deal request |
| `PUT /api/deals/:id/status` | Update deal status |
| `GET /api/deals/earnings` | Creator earnings dashboard |
| `GET /api/deals/analytics` | Brand campaign analytics |
| `POST /api/payments/create-subscription` | Start Stripe subscription |
| `POST /api/disputes` | File a dispute |
| `POST /api/ratings` | Submit post-deal rating |
| `GET /api/messages/rooms` | Get chat rooms |
| `GET /api/admin/stats` | Admin platform stats |
| `GET /api/admin/disputes` | Admin dispute list |
| `PUT /api/admin/disputes/:id/resolve` | Resolve dispute |

---

## Design System

- **Primary**: `#000000` (black)
- **Secondary**: `#FFFFFF` (white)
- **Accent**: `#FF6B00` (orange) — buttons, highlights, badges
- **Font**: System (SF Pro on iOS, Roboto on Android)
- Dark tab bars, white content cards, orange CTAs throughout

---

## Legal

Both Terms of Service and Privacy Policy screens are shown during signup. Users must check both boxes before creating an account. `agreedToTerms` and `agreedToPrivacy` are stored with timestamps on the User model.
