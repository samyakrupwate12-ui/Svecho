# Svecho by Svest (Phase 1 Prototype)

> **Mobile-first platform that helps customers turn their genuine in-store experiences into honest, well-worded reviews.**

Repository: [https://github.com/samyakrupwate12-ui/Svecho](https://github.com/samyakrupwate12-ui/Svecho)

---

## 🚀 Overview

**Svecho by Svest** bridges the gap between satisfied store visits and public Google reviews. Rather than forcing awkward surveys or generic star ratings, Svecho provides an in-store companion where customers can select their purchased products, choose a genuine rating, input brief notes in English, Hindi, or Marathi, and copy a polished draft directly to Google.

### Core Ethical & Product Tenets
1. **Zero Review Gating**: The Google Review destination is equally available for all ratings (1 star to 5 stars). Svecho never filters out critical feedback.
2. **Customer Autonomy**: Svecho drafts a starting point, but customers retain full control to edit every word and must post to Google themselves from their personal Google account.
3. **Sentiment Preservation**: The drafting engine preserves authentic customer sentiment and never invents purchases, fictitious praise, or unmentioned experiences.
4. **Transparent AI Notice**: Phase 1 is a frontend prototype. We explicitly show that AI generation will be connected in Phase 2, providing context-aware preview drafts without fake backend claims.

---

## 🎨 Design & Aesthetic System

Built strictly following the dashboard and customer review mobile mockups:
- **Warm White Background**: `#fbf9f5` soft paper tone.
- **Charcoal Typography**: High-contrast, legible dark slate `#1a1d1a` text.
- **Vibrant Lime Green Accents**: `#84cc16` accents and custom doodle underlines.
- **Minimalist Cards**: Generous `rounded-3xl` corners with soft borders and subtle shadows.
- **Artisanal Graffiti Doodles**: Background SVG doodles (*"Good Reviews Brighter Business"*, *"Nashik"*, *"People Share Progress"*, *"Small Business Big Voices"*, temple landmarks, stars, and speech bubbles).
- **Illustrative Map Preview**: Custom SVG map showcasing Godavari River, Panchavati, road grid, and a radiant marker pin for the business, clearly labelled **"Preview Map"**.
- **Official Brand Mark**: `svecho` with 3 lime radiant burst strokes over the `o`, with `by Svest` subline.

---

## 📱 Implemented Pages

### 1. `/setup` — Business Setup
- **Business Name** input with automatic URL-safe slug generation.
- **Category & Dependent Subcategory**:
  - *Furniture* (Living Room, Bedroom & Mattresses, Modular Kitchens, Custom Woodwork, etc.)
  - *Restaurants & Cafés* (Casual Café, Fine Dining, Bakery & Patisserie, Thali, Street Food, etc.)
  - *Salons* (Hair Styling, Bridal Grooming, Nail Studio, Skin Care, Men's Barbering, etc.)
  - *Retail* (Clothing & Ethnic Wear, Electronics, Jewelry, Footwear, Organic Grocery, etc.)
  - *Professional Services* (Interior Design, Chartered Accountant, Dental Clinic, etc.)
- **Product & Service Selection**: Interactive tag pills with "+ Auto-fill suggestions" shortcut.
- **Business Keywords as Editable Tags**: Add and remove contextual tags.
- **City / Region & Street Address**.
- **Google Review URL Validation**: Validates HTTPS links strictly matching Google Maps, Google Business Profile, or `g.page` URLs.
- **Demo Defaults**: Quick button to restore "Sai Furniture, Nashik, Maharashtra" default demo settings.

### 2. `/dashboard` — Business Dashboard (Mockup 2)
- **Business Profile Summary**: Name, category, and city pill with quick profile drawer and edit action.
- **Headline**: *"Your voice, amplified."* with lime-green doodle underline.
- **Demo Metrics**:
  - `24` Drafts created this month.
  - `18` Google link clicks this month.
- **Your Business on the Map**: High-fidelity illustrative map preview of Nashik / Godavari River / Panchavati.
- **Turn Visits into Voices (QR Card)**:
  - Live QR code encoding the real customer review URL (`/r/[slug]`).
  - **Download QR** button (exports high-res PNG).
  - **Preview review page** direct link.
  - **Localhost QR Explanation**: Explains that scanning `localhost` QR codes with an external phone requires a shared Wi-Fi network or tunnel.
- **Trial Display**:
  - Clearly displays *"Trial display: 3 free generations total"* (Starter trial preview).
  - Visual progress bar without real billing enforcement.
- **Bottom Navigation Bar**: Responsive tabs (`Home`, `Activity` demo stream, `QR Code` full view, `Settings` drawer).

### 3. `/r/[slug]` — Customer Review Page (Mockup 1)
- **Business Header**: Store icon, business name, city, and illustrative map preview.
- **Rating Selector**: 1 to 5 stars, **unselected by default**, with dynamic labels (*4 · Good*, *5 · Excellent*, etc.).
- **Product / Service Chips**: Easily select what was purchased or experienced.
- **Customer Experience Input**: Multi-line textarea for notes.
- **Multilingual Support**: Language selector for **English**, **हिंदी (Hindi)**, and **मराठी (Marathi)**.
- **"Help me write" Button**:
  - Transparent notification: *"AI generation will be connected in Phase 2"*.
  - Generates context-aware sample drafts preserving user sentiment.
- **Editable Draft Area**: Instant toggle to edit the draft directly before copying.
- **Google Posting Actions**:
  - Prominent **"Copy & open Google"** primary button.
  - Separate **"Copy review only"** and **"Open Google directly"** buttons.
  - Clipboard failure fallback modal with manual copy helper.
  - Explanatory note: *"Paste your review on Google and post it yourself."*

---

## 🛠️ Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack, React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **QR Engine**: `qrcode` (SVG + Canvas rendering + PNG exporter)
- **Storage**: Browser LocalStorage (`svecho_business_profile`)

---

## 🏃 Setup & Running Locally

### Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+` or `v11+`

### Installation
```bash
# Clone the repository
git clone https://github.com/samyakrupwate12-ui/Svecho.git
cd svecho

# Install dependencies
npm install
```

### Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
npm run start
```

---

## ⚠️ Phase 1 Prototype Limitations

| Aspect | Phase 1 Status | Phase 2 Plan |
| :--- | :--- | :--- |
| **Data Persistence** | Browser `localStorage` (saved in current browser only) | Supabase / PostgreSQL cloud database |
| **Authentication** | None (public demo mode) | Business owner auth (Google / Magic link) |
| **AI Generation** | Sentiment-preserving context drafts with clear preview badge | Live Gemini API integration with sentiment checks |
| **Billing / Usage** | Visual demo counter (3 free generations trial display) | Razorpay subscription checkout & draft quotas |
| **Storefront QR** | Encodes current origin + slug (localhost notice displayed) | Production domains with custom print templates |

---

## 📄 License
Private prototype developed for Svest.
