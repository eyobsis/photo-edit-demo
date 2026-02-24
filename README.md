## Photo Printing Order Web App Demo

A full-flow demo for a photo printing SaaS: product listing → product detail → editor → cart → checkout → confirmation. The demo focuses on the core editor workflow, batch mode, and a clean UX for mobile-first uploads.

### Tech Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4
- Fabric.js for canvas editing and clipping
- Zustand for client-side cart + editor session state

### Demo Flow (Sections 1–6)

1. **Product listing (Homepage)**: Interactive categories and variations with pricing.
2. **Product detail pop-up**: Variation detail modal and Buy This CTA.
3. **Editor**: Mobile-first upload, watermarked preview, zoom/pan, text, stickers, batch previews.
4. **Cart**: Watermarked thumbnails, quantity controls, promo input, shipping calculator.
5. **Checkout**: Full order summary, customer fields, payment method + receipt upload for bank.
6. **Confirmation**: Order number and backend automation preview (email + export).

### Requirement Coverage

- **Template mapping per variation**: Product variations map to template IDs in `app/products/data.ts`. The editor auto-loads the correct template set.
- **Batch mode**: Batch upload generates watermarked previews with “Add All to Cart” on the editor sidebar.
- **Gift set progress flow**: Gift set variations include multi-step progress (4R → Instagram) and auto-switch templates per step.
- **Strict no-cloud-upload rule**: Demo is client-only. No uploads are sent anywhere until `Place Order` (backend integration stub in confirmation).
- **Session recovery**: Editor + cart sessions persist locally for 2 hours and auto-prune.
- **Event pages**: Dynamic event storefront at `/events/[eventId]` with curated products/templates.

### Routes

- `/` — Product listing + product detail pop-up
- `/editor` — Editor (loads variation from `?variation=`)
- `/cart` — Cart with watermarked previews
- `/checkout` — Checkout + payment selection
- `/confirmation` — Confirmation summary
- `/admin` — Admin controls mock
- `/events/wedding-studio` — Example event page

### Project Structure

```
app/
  page.tsx                 # Product listing + detail modal
  editor/EditorClient.tsx  # Fabric editor with watermark + batch mode
  cart/page.tsx            # Cart UI
  checkout/page.tsx        # Checkout UI
  confirmation/page.tsx    # Confirmation UI
  admin/page.tsx           # Admin mock (config dashboard)
  events/[eventId]/page.tsx # Event storefront
  products/data.ts         # Categories, variations, template mapping
  products/events.ts       # Event page configuration
lib/canvas.ts              # Fabric helpers (clipping, watermark)
store/editor-store.ts      # Editor state + 2hr TTL
store/cart-store.ts        # Cart state + 2hr TTL
```

### Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to start the flow. For a production bundle use:

```bash
npm run build
npm run start
```

### Notes for Backend Automation (Milestone 3)

- **Cloud export**: Confirmed orders should generate watermark-free files and upload to Drive/Dropbox.
- **Folder structure**: 
  - `Orders/YYYYMMDD_HHMMSS_OrderNumber/`
  - `order.txt`, `payment_receipt.jpg` (optional)
  - Print files named `xQTY_templateName_XX.png`
- **Notifications**: Send receipt to the guest and order summary to the owner via SMTP/API.

### What’s Mocked in This Demo

- The confirmation page shows how backend automation would be triggered.
- Admin controls are UI-only placeholders for managing products, templates, and stickers.
- Multi-slot (photo strip) editing is represented by template metadata and bundle steps, but not fully interactive yet.

### Replace Assets

- Drop real templates into `public/templates/`.
- Replace sticker SVGs in `app/templates/stickers.ts`.
- Update products and pricing in `app/products/data.ts`.
