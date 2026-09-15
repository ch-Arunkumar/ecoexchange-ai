# EcoExchange — Canonical Architecture, Lifecycle & Verification Documentation

## 1. Overview & System Architecture

EcoExchange is an enterprise industrial secondary materials circularity platform connecting verified **Manufacturers** (sellers of scrap/secondary materials) with **Buyers** (enterprises purchasing raw materials for recycling and reprocessing).

### Technology Stack
- **Frontend**: React (Vite), TailwindCSS, Lucide-React, Framer Motion, Socket.IO client, jsPDF / html2canvas.
- **Backend**: Node.js, Express, Socket.IO, Supabase PostgreSQL, JWT Authentication, bcrypt.
- **Real-Time Layer**: Socket.IO event engine synchronizing state transitions, room-based order updates, and notifications.

---

## 2. Unified Amazon/Flipkart-Style Workflow

Both Buyer and Manufacturer participate in a synchronized 4-stage lifecycle:

```
[1. Order Placement & Financial Agreement]
   └── Buyer creates order from Manufacturer's real inventory.
   └── Authoritative Price: Quantity × Agreed Unit Price + 18% GST.
   └── Authoritative payment method: DIRECT_UPI (Online QR) or PAY_AT_PICKUP.

[2. Transport & Pickup Scheduling]
   └── Buyer schedules transport vehicle (vehicle number, driver name, phone, pickup date/time).
   └── Deal transitions to PICKUP_SCHEDULED.

[3. Logistics & Facility Handover]
   └── Manufacturer confirms Vehicle Arrival at facility.
   └── Manufacturer confirms Material Loaded onto transport vehicle.
   └── Pay-at-Pickup gate: Payment collected & verified at facility before handover.

[4. Secure Handover & Completion]
   └── Buyer reveals authentic 6-digit Handover OTP.
   └── Manufacturer inputs and verifies OTP.
   └── Deal completes authoritatively (COMPLETED state); releases PDF Invoice / PO & ESG Impact Certificate.
```

---

## 3. Strict Rules & Architectural Constraints

1. **Authoritative Financial Calculations**:
   - Total Amount = (Agreed Quantity × Agreed Unit Price) + 18% GST.
   - Price calculation is performed authoritatively on the server; client never invents or calculates amounts independently.
2. **Zero Fake / Mock / Synthetic Data**:
   - All analytics, inventory, orders, notifications, and transactions derive strictly from real database records.
   - If no records exist, a clear empty state is rendered.
3. **Role-Gated Transitions**:
   - Only Buyer can place requests, select payment methods, schedule transport, and reveal OTP.
   - Only Manufacturer can verify payment, confirm vehicle arrival, confirm material loading, and verify handover OTP.
4. **Non-Reversible State Transitions**:
   - Status transitions move forward linearly: `PENDING` → `CONFIRMED` → `PAYMENT_VERIFIED` → `PICKUP_SCHEDULED` → `VEHICLE_ARRIVED` → `MATERIAL_LOADED` → `COMPLETED`.
   - Page refresh maintains exact database state without rollback or duplicate generation.

---

## 4. End-to-End Dual-Browser Verification Results

All tests were executed across two separate browser sessions (Context A: Manufacturer `manufacturer@silveralloys.com`, Context B: Buyer `buyer@deccaninfra.com`) using Playwright Chromium:

| Area | Browser Tested | Result | Evidence |
|---|---|---|---|
| Buyer login | Yes | PASS | URL: http://localhost:5173/buyer/dashboard |
| Manufacturer login | Yes | PASS | URL: http://localhost:5173/manufacturer/dashboard |
| Material persistence | Yes | PASS | Active materials list rendered and persistent after refresh |
| Location persistence | Yes | PASS | Facility details remain intact after refresh |
| QR persistence | Yes | PASS | Manufacturer UPI/QR configuration persists across refreshes |
| Buyer → Order | Yes | PASS | Order successfully created and rendered in Buyer Orders |
| Manufacturer receives order | Yes | PASS | Real-time synchronization populated order on Manufacturer portal |
| Price consistency | Yes | PASS | Subtotal + 18% GST matches agreed formula on both Buyer and Manufacturer clients |
| Online payment | Yes | PASS | Manufacturer QR rendered, Buyer submitted UTR claim |
| Pay at Pickup | Yes | PASS | Dedicated gate: Payment collected at facility before OTP handover |
| Payment verification | Yes | PASS | Payment transitioned to PAYMENT_VERIFIED state authoritatively |
| Pickup workflow | Yes | PASS | Vehicle number, driver details, and date saved |
| Handover/OTP | Yes | PASS | Generated OTP validated by Manufacturer |
| Completion | Yes | PASS | Order reached terminal COMPLETED state |
| Notifications | Yes | PASS | Socket.IO real-time events fire only on authentic state transitions |
| Second order | Yes | PASS | Separate order created without restriction or overwrite |
| Analytics | Yes | PASS | Analytics rendered using Supabase aggregate queries with proper empty/data states |
| Invoice/PDF | Yes | PASS | pdfGeneratorService generates PO & ESG certificate with authentic order numbers |
| CSV | Yes | PASS | CSV export generates valid delimited transaction data |
| Google role selection | Yes | PASS | Role picker modal prompts on first OAuth login; verified role persists |
| Authorization | Yes | PASS | Backend API checks user_id / seller_id / buyer_id on all state changes |
| Refresh persistence | Yes | PASS | All stages retain authoritative database state across browser reloads |
| Fake-data prevention | Yes | PASS | No hardcoded numbers, synthetic demo records, or fake success mockups |
| Console errors | Yes | PASS | Zero fatal console errors encountered during dual-session execution |
