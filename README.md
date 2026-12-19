# kāru. — Quickeee Engineering Assignment

A responsive five-screen shopping flow for **kāru.**, a mock small-batch specialty coffee and ceramic brewing store — built from browsing products all the way to a confirmed (mocked) payment.

## Screens in the flow

1. **Product listing (`/`)** — 13 products with matching studio photography, live search (`/` shortcut), category tabs, price range chips, sorting (Featured, Price low→high, Price high→low, Best discount), wishlist toggle, skeleton loader, empty state, and a responsive variant picker sheet/modal.
2. **Bag (`/bag`)** — Item list with inline variant switching (merges cleanly when switching to a variant already in the bag), quantity stepper, remove with Undo toast, move to wishlist, free-delivery progress bar (`> ₹999`), price breakdown in Indian format (`₹1,299`, `₹12,499`), coupon summary, and empty bag state.
3. **Coupons (`/coupons`)** — 6 active flat & percentage coupons split into **Available** and **Unavailable** (with exact shortfall amounts and mini progress bars), dynamic **Best offer** badge based on current bag subtotal, copy code, expandable terms, and manual code entry with validation for empty, unknown, below-minimum, already-applied, and expired (`MONSOON25`) codes.
4. **Checkout & payment (`/checkout`)** — Calm, focused layout with saved addresses (change or add new with Indian phone/pincode validation), delivery window picker, sticky summary on desktop & expandable sticky bar on mobile, and 4 mocked payment methods:
   - **UPI** — Google Pay, PhonePe, Paytm quick picks + UPI ID validation (`fail@upi` triggers the mock failure & retry path).
   - **Card** — Masked saved cards + new card form grouped in fours, `MM/YY` expiry check, CVV, name, and live Visa / Mastercard / RuPay badge detection (cards ending in `0000` trigger a mock decline).
   - **Net Banking** — 6 popular banks as quick-pick tiles + dropdown of 16 banks.
   - **Cash on Delivery** — Enabled strictly under `₹5,000`; automatically disabled and switched away if the payable total crosses `₹5,000`.
   - Double-tap guarded processing state before confirming.
5. **Payment success (`/success`)** — Animated checkmark confirmation, order ID, amount paid, payment summary, date/time, estimated delivery date & slot, itemized breakdown, downloadable/printable/shareable receipt, and **Continue shopping** (clears the bag and coupon and returns to `/`).

## Tech stack

- **React 19 + TypeScript** — Clean component boundaries and strict typing on product/coupon/pricing math.
- **Vite** — Fast dev server and tiny production bundle.
- **Tailwind CSS v4** — Custom design tokens (`@theme`) for the warm cream/espresso/terracotta/sage palette and typography (`Bricolage Grotesque`, `Inter`, `JetBrains Mono`).
- **React Router** — Five clean routes with SPA fallback config for Vercel (`vercel.json`) and Netlify (`public/_redirects`).
- **Lucide Icons** — Crisp, lightweight line icons.
- **No backend / no Redux** — React Context + `useReducer` synced to `localStorage`.

## Getting started

Make sure you are in the project root directory (the folder containing `package.json`, e.g. `quickeee_assignment`):

```bash
git clone https://github.com/Souma20/quickeee_assignment.git
cd quickeee_assignment
npm install
npm run dev
```

Build for production (also run from the project root):

```bash
npm run build
npm run preview
```

## Thought process & trade-offs

### Design direction
I wanted the store to feel like a real independent Indian specialty coffee shop (inspired by editorial coffee mags and ceramic studios) rather than a default dark/purple dashboard. Warm paper cream (`#F7F3EC`), deep espresso ink (`#1C1814`), burnt terracotta (`#D44E2A`), and sage green (`#3D6649`) for savings and confirmation keep the whole flow cohesive while letting Checkout calm down visually so the user trusts the final step.

All 13 product photos share the same warm linen studio lighting and sit in `public/images/` so there are zero broken external URLs or aspect-ratio mismatches.

### Key engineering decisions
- **Single source of truth for totals:** `calculateBagTotals()` in `src/utils/pricing.ts` computes MRP, product discount, coupon discount, delivery threshold, savings, and amount payable in one place. Every screen reads the exact same output, so numbers never drift.
- **Edge cases baked into the reducer:**
  - Changing a bag item's variant to one that already exists in the bag merges quantities instead of creating duplicate rows.
  - Lowering quantities below an applied coupon's minimum order automatically removes the coupon and shows a warning toast explaining why.
  - Visiting `/checkout` with an empty bag shows a safe state back to `/`.
  - If a bag crosses `₹5,000` while COD was previously remembered, Checkout cleanly falls back to UPI.
  - Double-tap prevention uses both a `useRef` guard and a disabled/modal processing shield.
- **Always-visible footer:** The footer stays pinned cleanly at the bottom of every screen (`sticky bottom-0`), and the mobile Checkout sticky pay bar sits directly above it (`bottom-10`) so neither overlaps the other on 360px phones.
- **Accessibility:** Semantic landmarks, labels tied to inputs, `aria-live` announcements for bag badge and toasts, visible terracotta focus rings, `prefers-reduced-motion` support, and comfortable touch targets.

### What I'd improve next
- Add a real product detail route (`/product/:slug`) with tasting notes, brew recipes, and image galleries instead of only the quick-add sheet.
- Write unit tests (Vitest) covering `pricing.ts` and `validation.ts` edge cases (month boundaries for card expiry, coupon stacking rules, ₹999 vs ₹1,000 delivery threshold, ₹4,999 vs ₹5,000 COD threshold).
- Move the product catalog behind a mock API layer (MSW or JSON server) with real pagination and error retry states.
- Add keyboard arrow-key navigation inside the variant picker radiogroup and focus trapping inside modals/drawers.

## Folder structure

```text
src/
  components/   # Shared layout, header, footer, cards, modals, drawers
  data/         # Products, coupons, saved addresses, banks, slots
  pages/        # The 5 screens (Listing, Bag, Coupons, Checkout, Success)
  store/        # StoreContext + reducer + localStorage sync + toast queue
  types/        # Shared TypeScript interfaces
  utils/        # INR formatting, pricing math, form validation, receipt export
```

---

Made with ❤️ by Souma
