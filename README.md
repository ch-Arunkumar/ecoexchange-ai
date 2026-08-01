# EcoExchange AI – Industrial Waste Exchange Platform ♻️⚡

> **Transforming Industrial Waste Streams into Valuable Circular Resources**  
> An enterprise-grade circular economy platform leveraging **Artificial Intelligence**, **Graph Neural Relational Mapping (Neo4j)**, **PostgreSQL**, and **Location Intelligence (Google Maps API)** to match industrial waste producers with secondary manufacturers and recyclers.

---

## 🌟 Executive Overview

**EcoExchange AI** connects manufacturing hubs generating byproduct/waste materials (Steel Scrap, Polymers, Chemical Byproducts, Electronic Components) with secondary industries capable of upcycling or re-purposing those materials.

By automating material taxonomy matching, freight distance routing, and environmental carbon offset tracking, the platform minimizes landfill deposition while enabling zero-waste supply chains.

---

## 🎨 UI/UX Design Philosophy

Inspired by modern enterprise SaaS platforms (**Stripe, Linear, Vercel, Framer, Notion**):

- **Color Palette:**
  - **Primary Slate:** `#0F172A`
  - **Accent Eco Green:** `#22C55E`
  - **Accent Industrial Blue:** `#2563EB`
  - **Canvas Background:** `#FAFAFA`
  - **Card Container:** `#FFFFFF` (with soft `#0000000D` shadows & `#E5E7EB` borders)
- **Typography:**
  - **Headings:** Google Fonts `Poppins`
  - **Body Text:** Google Fonts `Inter`
- **Aesthetic:** Generous whitespace, rounded-2xl/3xl corners, glassmorphism (`.glass-nav`, `.glass-card`), subtle hover elevations, and responsive layout grids.

---

## 🚀 Implemented Features (Sprint 0 – Sprint 7)

### 1. Master System Architecture & Database Blueprint
- Complete design specifications for PostgreSQL transactional schema (11 entities) and Neo4j Graph Symbiosis model (`SELLS`, `NEEDS`, `MATCHES`, `LOCATED_IN`).
- Specified REST API endpoint conventions (`/api/v1/*`) and Role-Based Access Control (`ADMIN`, `MANUFACTURER`, `BUYER`, `GUEST`).

### 2. Glassmorphic Sticky Navbar (`src/components/layout/Navbar.jsx`)
- Transitions dynamically from transparent blur to solid white with ambient shadow on scroll (>50px).
- Active link routing via React Router `NavLink` with animated hover underlines.
- Mobile-responsive sliding navigation drawer powered by Framer Motion.

### 3. Premium SaaS Hero Section (`src/components/home/Hero.jsx`)
- Desktop `min-h-[95vh]` height with centered copy and 3-line heading (*"Transform Industrial Waste into Valuable Resources"*).
- **Interactive Glass Workspace Preview Container:**
  - **Waste Listing Card:** Steel Scrap | 12 Tons | Hyderabad.
  - **AI Recommendation Engine:** ABC Steel Industries | 98% Match | 8 km distance.
  - **Realized Impact Metrics:** Carbon Saved: 2.8 Tons | Money Saved: ₹42,000 | ESG Score: +18%.

### 4. Live Impact Statistics Section (`src/components/home/StatsSection.jsx`)
- 4 live counters:
  - **1,250+** Industries Connected (`Building2` icon)
  - **18,500 Tons** Waste Reused (`Recycle` icon)
  - **28,000 kg** Carbon Saved (`Leaf` icon)
  - **95%** Successful AI Matches (`BrainCircuit` icon)
- Integrated `react-countup` with Framer Motion `useInView` for viewport-triggered counting.

### 5. 4-Step "How It Works" Workflow (`src/components/home/HowItWorks.jsx`)
- Step 01: *List Industrial Waste*
- Step 02: *AI Finds the Best Match*
- Step 03: *Connect & Negotiate*
- Step 04: *Track Environmental Impact*
- Features an animated horizontal gradient timeline bar on desktop and vertical timeline on mobile.

### 6. Trusted Enterprise Network (`src/components/home/TrustedCompanies.jsx`)
- Showcases verified corporate partners across Steel, Automobile, Plastic, Electronics, Chemical, and Construction sectors.
- Includes green verification status badges (`Verified Partner`) and hover spring animations.

### 7. Reusable Design System Component Library (`src/components/ui/`)
- `PrimaryButton`: Accent green background, loading state spinner, Framer Motion scaling, focus rings.
- `SecondaryButton`: White background, dark text, subtle border, hover shading.
- `Card`: Configurable hover elevation, padding options, `rounded-2xl` styling.
- `Badge`: Status tags (`success`, `info`, `warning`, `slate`, `muted`, `outline`).
- `SectionTitle`: Configurable section headers with badge pills, subtitles, and center alignment.

---

## 📁 Project Structure

```
industrial-waste-exchange/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── home/
│   │   │   ├── Hero.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── StatsSection.jsx
│   │   │   └── TrustedCompanies.jsx
│   │   ├── layout/
│   │   │   ├── Footer.tsx
│   │   │   └── Navbar.jsx
│   │   └── ui/
│   │       ├── Badge.jsx
│   │       ├── Card.jsx
│   │       ├── PrimaryButton.jsx
│   │       ├── SecondaryButton.jsx
│   │       ├── SectionTitle.jsx
│   │       └── ...
│   ├── constants/
│   │   ├── navigation.ts
│   │   └── site.ts
│   ├── context/
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   │   ├── useMediaQuery.ts
│   │   └── useScrollPosition.ts
│   ├── layout/
│   │   ├── BackgroundPattern.tsx
│   │   ├── Container.tsx
│   │   ├── Footer.tsx
│   │   ├── Navbar.tsx
│   │   └── Section.tsx
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── FeaturesPage.tsx
│   │   ├── Home.jsx
│   │   ├── LandingPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── routes/
│   │   └── AppRoutes.tsx
│   ├── styles/
│   │   └── globals.css
│   ├── utils/
│   │   └── cn.ts
│   ├── App.tsx
│   └── main.tsx
├── architecture_blueprint.md
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🛠️ Getting Started & Local Development

### Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed on your system.

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/ecoexchange-ai.git

# Navigate into the project directory
cd ecoexchange-ai

# Install npm packages
npm install
```

### 2. Run the Local Development Server
```bash
npm run dev
```
Open your browser and navigate to:
👉 `http://localhost:5173/`

### 3. Production Build & Type Checking
```bash
# Verify TypeScript definitions & build production bundle
npm run build
```

---

## 🛠️ Tech Stack & Key Libraries

| Technology | Purpose |
|---|---|
| **React 19** | Core UI Library |
| **Vite 8** | Next-Generation Frontend Tooling & Fast HMR |
| **Tailwind CSS v4** | Utility-First CSS Framework |
| **Framer Motion** | Micro-interactions, Scroll Animations & Transitions |
| **React Router DOM v6** | Client-side Nested Layout Routing |
| **Lucide React & React Icons** | Modern Vector Icons |
| **React CountUp** | Viewport-triggered Numerical Counters |
| **React Helmet Async** | SEO Meta Title & Description Management |

---

## 📄 Architecture Documentation

For complete enterprise database schemas, graph algorithms, and REST API specifications, refer to the [Architecture Blueprint Document](architecture_blueprint.md).

---

## 📜 License

This project is licensed under the MIT License - see the `LICENSE` file for details.
