# EcoExchange AI — Industrial Circular Economy & Material Exchange Platform
**Single Authoritative Project Master Document (README.md)**

---

## 📌 1. Executive Summary & Mission
**EcoExchange AI** is a full-stack, enterprise-grade B2B industrial symbiosis platform designed to digitize, match, negotiate, and execute secondary raw material feedstock exchanges between waste-generating Manufacturers and industrial Buyers. 

### Core Architectural Guarantees
1. **100% Real-Data Driven**: Zero synthetic, fake, fallback, or hardcoded records. Honest empty states when data is pending.
2. **Strict Entity Isolation**: Buyer Requirements, Manufacturer Listings, AI Matching scores, Counter-Offers, Deals, and Payments remain strictly isolated entities with immutable mathematical precision.
3. **Database as Single Source of Truth**: PostgreSQL stores all authoritative transactions and financial metrics.
4. **Server-Side Direct Payments & Handover**: Direct UPI/QR payments and Pay at Pickup derive strictly from verified PostgreSQL Deal total amounts with authoritative Manufacturer verification and single-use Handover OTP.
5. **Secure Authentication & RBAC**: JWT tokens with strict role-based access control (Buyer, Manufacturer, Admin), Google Sign-In support without dummy password requirements, and RFC 6238 TOTP 2FA.

---

## 🏗️ 2. Technology Stack & Infrastructure

```mermaid
graph TD
    Client["React 18 + Vite Frontend<br/>Tailwind CSS | Framer Motion | Lucide Icons"]
    Backend["Node.js + Express.js API Server<br/>Port 5000 / Dynamic Port"]
    Postgres[("PostgreSQL Database<br/>Supabase Service Engine")]
    SocketIO["Socket.IO Real-Time Engine<br/>Authenticated User & Deal Rooms"]
    AI["AI Matching & Distance Matrix Engine<br/>Weighted Multi-Score Optimization"]
    DirectPay["Direct Payment Engine<br/>UPI / QR & Pay at Pickup"]

    Client <-->|REST API + JWT| Backend
    Client <-->|WebSocket Real-Time| SocketIO
    Backend <--> Postgres
    Backend <--> SocketIO
    Backend <--> AI
    Backend <--> DirectPay
```

### Stack Components
- **Frontend**: React 18, Vite, TypeScript/JavaScript, Tailwind CSS, Lucide React, Framer Motion, Context API.
- **Backend API**: Node.js, Express.js, Helmet, CORS, Morgan, JWT (`jsonwebtoken`), BCrypt.js.
- **Database**: PostgreSQL with parameterized queries via Supabase client.
- **Real-Time Engine**: Socket.io (WebSocket + polling fallback with room-level authorization).
- **Payment Layer**: Direct UPI/QR (with deal snapshot) and Pay at Pickup.
- **Map & Spatial**: Leaflet / OpenStreetMap with server-side forward and reverse geocoding.

---

## 📊 3. Entity Pipeline & Data Integrity Lifecycle

```mermaid
flowchart TD
    Req["1. BUYER REQUIREMENT<br/>(buyer_requests: requested_quantity, offer_price, status)"]
    Mat["2. MANUFACTURER LISTING<br/>(materials: quantity, unit, price, quality_grade)"]
    Match["3. AI MATCHING SCORE<br/>(Calculated without mutating source records)"]
    Offer["4. OFFER & COUNTER-OFFER<br/>(Negotiation events: counter_price, counter_quantity)"]
    Deal["5. AUTHORITATIVE DEAL<br/>(deals: quantity, price, subtotal, gst_tax, total_amount)"]
    Pay["6. DIRECT PAYMENT<br/>(Direct UPI / QR or Pay at Pickup: verified amount === deals.total_amount)"]
    Pickup["7. PICKUP & VERIFICATION<br/>(Vehicle tracking & OTP loading confirmation)"]
    Done["8. SETTLEMENT & ESG<br/>(Deal completed upon verified Handover OTP)"]

    Req & Mat --> Match
    Match --> Offer
    Offer -->|Explicit Acceptance| Deal
    Deal --> Pay
    Pay --> Pickup
    Pickup --> Done
```

### Mathematical & Pricing Formulae
- **Taxable Subtotal**: $\text{Subtotal} = \text{deal.quantity} \times \text{deal.price}$
- **Integrated GST (18%)**: $\text{GST Tax} = \text{Math.round}(\text{Subtotal} \times 0.18)$
- **Grand Total Payable**: $\text{Total Amount} = \text{Subtotal} + \text{GST Tax}$

> **Authoritative Price Guarantee**:
> The Deal price is calculated strictly from the agreed quantity and agreed unit price (negotiated offer/counter-offer). It is **never** derived from the listing inventory, buyer budget estimates, or unverified frontend parameters.

### Authoritative Deal Lifecycle & Completion Gates

Once a Buyer Request is accepted, it transitions to `'Accepted'` / `'Converted to Deal'` and locks. The **Deal** becomes the single authoritative commercial entity. All operational workflows (payment, logistics, pickup, OTP handover, completion) are conducted exclusively on the Deal.

```
DEAL CONFIRMED
      ↓
PAYMENT METHOD SELECTION (Direct UPI/QR or Pay on Pickup)
      ↓
PICKUP SCHEDULED (Vehicle details & driver contact assigned)
      ↓
VEHICLE ARRIVED (Facility check-in)
      ↓
MATERIAL LOADED (Physical loading confirmed)
      ↓
PAYMENT VERIFICATION (Pay on Pickup: collected & verified now; Online: already verified)
      ↓
HANDOVER OTP (Buyer displays 6-digit OTP → Manufacturer enters & validates)
      ↓
DEAL COMPLETED (Authoritative completion recorded, ESG metrics credited)
```

#### Strict Deal Completion Conditions:
1. **Online Paid Deals**:
   - `payment_status === 'PAYMENT_VERIFIED'`
   - `material_loaded === true`
   - `handover_otp_verified === true`
2. **Pay on Pickup Deals**:
   - `payment_method === 'PAY_AT_PICKUP'`
   - `material_loaded === true`
   - `payment_status === 'PAYMENT_VERIFIED'` (collected at facility before OTP)
   - `handover_otp_verified === true`

The server rejects any attempt to mark a Deal as `COMPLETED` if any prerequisite condition is missing.

---

## 🗄️ 4. Primary Database Schemas

### 1. `companies` Table
```sql
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    industry VARCHAR(100) NOT NULL DEFAULT 'General Manufacturing',
    gst_number VARCHAR(50),
    business_license VARCHAR(100),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'India',
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    website VARCHAR(255),
    description TEXT,
    verification_status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. `users` Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    password_hash VARCHAR(255),
    role_id INTEGER NOT NULL,
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    profile_image TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3. `materials` (Manufacturer Listings) Table
```sql
CREATE TABLE materials (
    id SERIAL PRIMARY KEY,
    company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    quantity NUMERIC(12, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'Tons',
    quality_grade VARCHAR(50) NOT NULL,
    price NUMERIC(12, 2) NOT NULL,
    availability VARCHAR(50) DEFAULT 'Available',
    status VARCHAR(50) DEFAULT 'Active',
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    carbon_saving NUMERIC(10, 2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. `buyer_requests` Table
```sql
CREATE TABLE buyer_requests (
    id SERIAL PRIMARY KEY,
    material_id INTEGER REFERENCES materials(id) ON DELETE SET NULL,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    buyer_company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    manufacturer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    requested_quantity NUMERIC(12, 2) NOT NULL,
    offer_price NUMERIC(12, 2) NOT NULL,
    message TEXT,
    preferred_pickup_date DATE,
    counter_price NUMERIC(12, 2),
    counter_quantity NUMERIC(12, 2),
    response_message TEXT,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. `deals` Table
```sql
CREATE TABLE deals (
    id SERIAL PRIMARY KEY,
    deal_number VARCHAR(50) UNIQUE NOT NULL,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    buyer_company INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    seller_company INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    material_id INTEGER REFERENCES materials(id) ON DELETE SET NULL,
    buyer_request_id INTEGER REFERENCES buyer_requests(id) ON DELETE SET NULL,
    quantity NUMERIC(12, 2) NOT NULL,
    price NUMERIC(12, 2) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,
    gst_tax NUMERIC(12, 2) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    deal_status VARCHAR(50) DEFAULT 'Accepted',
    shipment_status VARCHAR(50) DEFAULT 'Awaiting Pickup',
    payment_status VARCHAR(50) DEFAULT 'Pending',
    carbon_saved NUMERIC(10, 2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);
```

### 6. `payments` Table
```sql
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    payment_number VARCHAR(100) UNIQUE NOT NULL,
    deal_id INTEGER UNIQUE REFERENCES deals(id) ON DELETE CASCADE,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    buyer_company INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    seller_company INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    reference VARCHAR(100),
    claimed_at TIMESTAMP WITH TIME ZONE,
    verified_by INTEGER REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🚀 5. API Reference & Endpoints

| Category | Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/login` | Email/Password login | None |
| **Auth** | `POST` | `/api/v1/auth/register` | User & Company onboarding | None |
| **Auth** | `GET` | `/api/v1/auth/me` | Current authenticated session | Bearer JWT |
| **Location** | `GET` | `/api/v1/buyer/profile/location` | Verified facility location | Bearer JWT |
| **Location** | `PUT` | `/api/v1/buyer/profile/location` | Save facility coordinates | Bearer JWT |
| **Materials** | `GET` | `/api/v1/materials` | Active material listings | None / Bearer |
| **Materials** | `POST` | `/api/v1/materials` | Create material listing | Bearer (Mfg) |
| **Requests** | `GET` | `/api/v1/buyer-requests` | Authenticated user requests | Bearer JWT |
| **Requests** | `POST` | `/api/v1/buyer-requests` | Submit purchase request / bid | Bearer (Buyer) |
| **Requests** | `PUT` | `/api/v1/buyer-requests/:id` | Status transition / counter-offer | Bearer JWT |
| **Deals** | `GET` | `/api/v1/deals` | Active participant deals | Bearer JWT |
| **Deals** | `GET` | `/api/v1/deals/:id` | Specific deal details | Bearer JWT |
| **Deals** | `PUT` | `/api/v1/deals/:id/status` | Advance deal lifecycle | Bearer JWT |
| **Payments** | `GET` | `/api/v1/payments/overview` | Role-tailored metrics | Bearer JWT |
| **Payments** | `GET` | `/api/v1/payments/transactions` | Transaction history | Bearer JWT |
| **Payments** | `GET` | `/api/v1/payments/deal/:dealId` | Deal financial state & snapshot | Bearer JWT |
| **Payments** | `POST` | `/api/v1/payments/select-method` | Select UPI or Pay at Pickup | Bearer (Buyer) |
| **Payments** | `POST` | `/api/v1/payments/claim` | Submit UTR payment claim | Bearer (Buyer) |
| **Payments** | `POST` | `/api/v1/payments/confirm` | Confirm payment received | Bearer (Mfg) |
| **Payments** | `POST` | `/api/v1/payments/reject` | Reject payment claim | Bearer (Mfg) |
| **Uploads** | `POST` | `/api/v1/upload` | Persisted material image upload | Bearer JWT |
| **Support** | `POST` | `/api/v1/support/contact` | Ticket creation & email dispatch | None / Bearer |

---

## 🔒 6. Security, Threat Modeling & Defensive Controls

1. **Zero Client Trust on Financials**: Frontend amount payloads are disregarded; backend strictly evaluates `deals.total_amount` directly from PostgreSQL.
2. **IDOR / BOLA Prevention**: Deal and payment endpoints verify that `user.id` or `user.company_id` matches either the Buyer or Seller on the deal record before granting access.
3. **Double-Payment Replay Shield**: `paymentService` checks if `payment_status === 'PAYMENT_RECEIVED'` before issuing any order or confirming cash collection.
4. **Direct Settlement Verification**: Direct payment verification executes authoritatively server-side upon Manufacturer confirmation.
5. **Unified Deal Transaction Command Center**:
   - Deals is the single authoritative transaction workspace (`/deals`, `/buyer/deals/:dealId`, `/manufacturer/deals/:dealId`).
   - Payments is an integrated lifecycle stage inside each Deal (Direct UPI / QR or Pay at Pickup), eliminating fragmented navigation.
6. **Separation of Profile Settings vs Account Preferences**:
   - Profile Settings (`/settings`): Organization, Facility Map Location, Verification, GSTIN, Company Details.
   - Account Preferences (`/preferences`): Theme, Language, Audio Alerts, Notification channels, Privacy.

---

## 🧪 7. Automated Test Suites & Verification Runbook

All automated tests use isolated database transactions or isolated test fixtures with strict automatic cleanup:

| Test Suite File | Command | Target Validation | Status |
| :--- | :--- | :--- | :--- |
| `test_lifecycle_consistency.js` | `node backend/test_lifecycle_consistency.js` | Full Requirement $\to$ Offer $\to$ Deal $\to$ Payment lifecycle | **PASS** |
| `test_price_consistency_suite.js` | `node backend/test_price_consistency_suite.js` | 15 server-side pricing & tampering tests | **PASS** |
| `test_production_security.js` | `node backend/test_production_security.js` | 16 RBAC, IDOR, JWT, HMAC, SQL Injection tests | **PASS** |
| `test_clean_payment_system.js` | `node backend/test_clean_payment_system.js` | 18 Direct Payment & Deal fulfillment tests | **PASS** |
| `test_payment_system_e2e.js` | `node backend/test_payment_system_e2e.js` | 10 Protected Payment & Settlement E2E tests | **PASS** |
| Frontend Production Build | `npm run build` | `tsc -b && vite build` client bundle verification | **PASS** |

---

## 📝 8. Operational & Maintenance Guidelines

1. **Database Migrations**: Add column migrations via PostgreSQL scripts in `backend/` without dropping active user or company records.
2. **Environment Variables**:
   - `PORT`: Backend service port (default: 5000).
   - `VITE_API_BASE_URL`: Frontend API target.
   - `VITE_SOCKET_URL`: Frontend Socket.io target.
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`: PostgreSQL connection credentials.
3. **Real-Data Policy**: Never inject mock arrays, fallback prices, or artificial statistics into production code paths.
