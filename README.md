# Svecho by Svest (Phase 2B: Real Gemini Review Drafting)

> **Mobile-first platform that helps customers turn their genuine in-store experiences into honest, well-worded reviews.**

Repository: [https://github.com/samyakrupwate12-ui/Svecho](https://github.com/samyakrupwate12-ui/Svecho)

---

## 🚀 Overview

**Svecho by Svest** bridges the gap between satisfied store visits and public Google reviews. Rather than forcing awkward surveys or generic star ratings, Svecho provides an in-store companion where customers can select their purchased products, choose a genuine rating, input brief notes in English, Hindi, or Marathi, and copy a polished draft directly to Google.

### Phase 2B Architecture Highlights
1. **Real Google Gemini AI Integration**: Connected to Google's official `@google/genai` SDK on the server side (`POST /api/draft`), powered by `GEMINI_API_KEY`.
2. **Configurable Free-Tier Models**: Defaults to `gemini-2.5-flash` (with support for `gemini-2.0-flash` or `gemini-1.5-flash`), all of which offer generous free tiers on Google AI Studio without requiring paid billing.
3. **Faithful Sentiment Preservation**: Critical negative feedback (delays, poor service, product defects) is strictly preserved and never sugarcoated, diluted, or replaced with false praise.
4. **Prompt Injection & Untrusted Data Defense**: All customer notes and business keywords are treated as raw untrusted data with strict system instructions and formatting boundaries.
5. **Atomic Database Quota Enforcement**: Exactly 3 free trial drafts per business enforced in PostgreSQL using row-level locking (`SELECT ... FOR UPDATE`). Concurrent requests cannot exceed the allowance.
6. **Automatic Reservation Rollback**: If Gemini generation encounters a network error, safety block, or API failure, the reserved quota slot is immediately released back to the business.
7. **Idempotency & Abuse Rate Limiting**: Client idempotency keys prevent duplicate generation, and hashed IP rate limiting protects the endpoint against automated abuse.
8. **Transparent Customer Notice**: Clear pre-generation disclosure informing the customer that their notes will be processed by Google Gemini. Customer retains full autonomy to edit every word before copying to Google.
9. **Zero Review Gating**: The Google Review link remains directly accessible for all star ratings (1 to 5) at all times.

---

## 🔐 Security Architecture

- **Server-Side API Key Only**: `GEMINI_API_KEY` is never exposed with `NEXT_PUBLIC_` or bundled into client code.
- **Database Row Level Security (RLS)**: Enforced across `businesses` and `draft_reservations`.
- **Atomic Concurrency Protection**: Quota reservation is transactional in PostgreSQL via `reserve_draft_quota`, preventing race conditions across serverless instances.
- **Sanitized Public Responses**: No internal IDs, IP hashes, or owner credentials are ever returned by `/api/draft` or `/r/[slug]`.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack, React 19)
- **AI Engine**: [Google Gemini](https://ai.google.dev/) via official `@google/genai` SDK
- **Authentication & Database**: [Supabase](https://supabase.com/) (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL with RLS)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **QR Engine**: `qrcode` (SVG + Canvas rendering + PNG exporter)

---

## 📋 Setup & Configuration Instructions

### 1. Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+` or `v11+`
- A free Supabase account at [supabase.com](https://supabase.com)
- A free Google AI Studio API key at [aistudio.google.com](https://aistudio.google.com)

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Add your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Run the Database Migrations
In your Supabase project dashboard -> **SQL Editor**, execute:
1. `supabase/migrations/20261025000000_business_auth_profiles.sql` (Creates `businesses` table, RLS, triggers)
2. `supabase/migrations/20261025010000_gemini_draft_quota_reservations.sql` (Creates atomic reservation RPCs, `draft_reservations` table, abuse indexes)

### 4. Running Locally
```bash
npm install
npm run dev
```

### 5. Production Build
```bash
npm run build
npm run start
```

---

## 📱 Routes & User Journeys

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Homepage overview and quick navigation |
| `/login` | Public | Owner email and password sign in |
| `/signup` | Public | Owner account registration and business onboarding |
| `/dashboard` | **Protected (Owner)** | Business analytics, trial quota tracker (X/3 used), store QR download, profile drawer, logout |
| `/setup` | **Protected (Owner)** | Configure business category, subcategory, products, keywords, address, and Google Review URL |
| `/r/[slug]` | Public (Any device) | Customer review companion: 1-5 star ratings, product chips, multilingual Gemini drafting, and Google Maps redirect |
| `POST /api/draft` | Public (Rate-limited) | Secure server endpoint for Gemini review generation with atomic quota reservations |

---

## 📄 License
Private prototype developed for Svest.
