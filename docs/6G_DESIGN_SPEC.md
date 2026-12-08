# Design Specification Blueprint — 6G Studio Aesthetic Adapted for Great Sagar Restaurant

Reference analyzed: `https://www.6g-studio.com/` (Evan Fasquelle, Awwwards Nominee)  
Target Business: **Great Sagar Restaurant** — VIP Road, near Bhadkal Gate / Jubilee Park, Chhatrapati Sambhajinagar, Maharashtra 431001 (`@Great_SAGAR_RESTAURANT__`, `+91 81499 50111`, `+91 81499 50777`).

---

## 1. Layout & Structural Architecture
- **Section Order:**
  1. **Dismissible Top Advisory Strip** (`<= 38px`): Weekend rush notice.
  2. **Sticky Glassmorphic Top Navigation (`64px` height, `max-w-7xl` / `1280px`)**: Single-row 3-zone header (`Brand Wordmark` — `5 Single-Line Nav Links` — `1 Primary Action`), transitioning from translucent glass (`#FFFFFF/90` with `backdrop-blur-md`) over the bright spatial canvas.
  3. **Full-Viewport Spatial Floating Stage (`min-h-[560px]`–`840px`)**: Open bright gallery field (`#FFFFFF`) with corner HUD micro-labels, live dual status/clock readout, circular sculptural culinary centerpiece, 6–8 orbiting/floating dish cards with subtle perspective tilt, and clean bottom category + physics HUD controls (`Pause`, `Zero Gravity`, `Reset`).
  4. **Section 01 — Categorized Interactive Menu (`max-w-7xl`, `py-16 sm:py-20`)**: Segmented category tabs, live search, Veg-only filter, 3-column desktop / 2-column tablet / 1-column mobile uniform dish grid (`gap-6 sm:gap-7`), plus Swiggy/Zomato/Menu PDF bar.
  5. **Section 02 — All-Occasion Bulk & Party Calculator (`max-w-7xl`)**: 2-column split (12-col grid: 7-col interactive configurator + 5-col live tabular estimate card) with celebration photography.
  6. **Section 03 — Smart Weekend & Sunday Booking Assistant (`max-w-7xl`)**: 12-col split (5-col crowd/policy guidance + 7-col interactive reservation form with automatic Saturday rush confirmation & Sunday party lock).
  7. **Section 04 — Heritage, Testimonials & VIP Road Map (`max-w-7xl`)**: 12-col split featuring real dining/feast visuals, local guest reviews, Instagram/Call/WhatsApp links, and embedded Google Map pin.
  8. **Quiet Editorial Footer + Mobile Quick-Action Dock (`h-12`, `< md` only)**.
- **Spacing Scale:** `4px` base unit (`p-2`, `p-4`, `p-6`, `p-8`, `gap-6` to `gap-12`, `py-16` to `py-20`).

---

## 2. Typography System (Closest Free Google Fonts Match)
- **Display / Editorial Serif:** `Cormorant Garamond` (weights `500`, `600`, `700`) — provides royal hospitality authority for headings (`clamp(2rem, 3.5vw, 3.25rem)`, `line-height: 1.02`, `tracking: -0.02em`).
- **UI, HUD & Body Sans:** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) — mirrors 6G Studio's razor-sharp geometric HUD micro-labels (`10px–11px`, uppercase, `tracking-[0.14em]` to `0.16em`) and clean body prose (`14px–16px`, `line-height: 1.6`).
- **Numeric Discipline:** `font-variant-numeric: tabular-nums` on all prices (`₹290`), guest sliders, kg totals, live IST clock, and phone numbers.

---

## 3. Color Palette
- **Gallery Primary Canvas (60%):** `#FFFFFF` / `#FFFDF9` (crisp sunlit gallery white making colorful dishes pop).
- **Structural Surfaces & Dark Anchors (30%):** `#24120B` (Deep Espresso), `#F8F4EC` (Warm Alabaster surface), `#1C3527` (Botanical Cardamom Dark).
- **Vibrant Nature & Spice Accents (10%):**
  - Primary CTA & Saffron Spice: `#E07A1F` (hover `#C96814`)
  - Burnished Gold Hairlines & Highlights: `#D4AF37`
  - Botanical Cardamom / Veg Indicator: `#2E5A44` / `#1F7A54`
  - Crimson Chilli / Non-Veg & Sunday Alert: `#9B2C1F`

---

## 4. Imagery Style
- **Photo Treatment:** High-resolution editorial culinary photography (`aspect-[4/3]` for floating gallery plates, `aspect-[16/10]` for menu cards, `aspect-[16/9]` for modal & celebration spreads), zero unverified external URLs.
- **Borders & Overlays:** Crisp `1px` hairline borders (`border-[#24120B]/12` or `border-[#D4AF37]/45`), `rounded-xl` (`12px`) cards, measured dark bottom gradient scrims (`from-[#24120B]/80 via-transparent to-transparent`) for 4.5:1 price legibility.

---

## 5. Animations & Interactions
- **Orbital & Zero-Gravity Physics (`FloatingCanvasHero`):** 60fps `requestAnimationFrame` elliptical orbit around the centerpiece (`rx: 36%`, `ry: 33%`), subtle vertical sinusoidal bobbing, pointer-drag with elastic bounds & momentum, hover pause, and **Zero Gravity** bounce physics.
- **Wave Text & Micro-Transitions:** Smooth compositor-only (`transform`, `opacity`) cubic-bezier easing (`[0.16, 1, 0.3, 1]`, `180ms–350ms`), subtle letter-by-letter / dual-line hover wave on brand & nav triggers, and blurred-backdrop (`backdrop-blur-md`) project/dish inspection modals.
- **Accessibility:** Full `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 6. Responsive Behavior
- **Breakpoints:** Mobile `< 640px`, Tablet `640px–1023px`, Laptop/Desktop `>= 1024px` (`max-w-7xl`).
- **Mobile Reflow:** Floating stage scales orbital cards (`82px` width, 6 balanced slots) cleanly around the `162px` circular centerpiece without edge clipping; Category tabs scroll horizontally; grids collapse smoothly from 3-col -> 2-col -> 1-col; compact bottom mobile quick-action bar (`48px`) provides 1-tap Call, WhatsApp & Menu PDF.
