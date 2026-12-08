# Great Sagar Restaurant — Project Summary & Wireframe Document

## 1. Business Brief
**Business Name:** Great Sagar Restaurant  
**Location:** VIP Road, near Bhadkal Gate / Jubilee Park, Chhatrapati Sambhajinagar (Aurangabad), Maharashtra 431001  
**Official Contact Numbers:** +91 81499 50111 / +91 81499 50777  
**Operating Hours:** 11:30 AM – 11:30 PM Daily  

Great Sagar Restaurant is a well-established family dining destination with culinary roots dating back decades in Aurangabad. The kitchen is renowned for slow-cooked Signature Chicken Dum Biryani, Mughlai & North Indian mains (Mutton Handi, Murgh Makhani), live-charcoal Tandoor platters, Indo-Chinese starters, and all-occasion bulk/party orders for 10 to 250+ guests.

---

## 2. Website Goals
1. **Increase Direct Sales & Inquiries:** Convert online visitors into dine-in table reservations, direct WhatsApp takeaway inquiries, and bulk party orders.
2. **Showcase Food Appeal Professionally:** Present Signature Biryani, Kebabs, Mughlai curries, and Indo-Chinese dishes with appetizing editorial photography and structured descriptions.
3. **Streamline Bulk & Party Lead Capture:** Provide an instant guest/weight calculator so families, corporate teams, and wedding hosts can generate accurate estimates and send them directly to +91 81499 50111.
4. **Manage Weekend & Sunday Booking Rules:** Communicate heavy weekend crowd expectations clearly while enforcing the Monday–Saturday advance party booking policy automatically.

---

## 3. Target Audience
- Local families & food lovers in Chhatrapati Sambhajinagar seeking trusted dine-in or weekend family packs.
- Event hosts, corporate offices (Waluj/Chikalthana MIDC), and wedding planners needing 2 kg to 50+ kg bulk Biryani or full catering spreads.
- Tourists and visitors near Bhadkal Gate & Jubilee Park looking for authentic Mughlai & North Indian cuisine.

---

## 4. Required Features Implemented
- **Sticky Glassmorphic Top Navigation & Dismissible Weekend Rush Advisory**
- **Editorial Hero Section** with live Sambhajinagar kitchen clock, Menu PDF download (`great-sagar-menu.pdf`), and Swiggy/Zomato links.
- **6G-Studio Inspired Spatial Gallery Showcase** (`Spatial Float` vs `Editorial Grid` mode toggle + blurred-backdrop dish inspection modal).
- **Categorized Interactive Menu & Live Order Inquiry Tray** (5 categories, Veg-only filter, instant search, live subtotal & WhatsApp order dispatch).
- **All-Occasion Bulk & Party Order Calculator** (10–250+ guests or 2–50+ kg Biryani weight + add-on course toggles + booking form handoff).
- **Smart Weekend & Sunday Booking Assistant** (Saturday priority tip + Sunday party reservation lock with direct phone fallback).
- **Heritage Story, Patron Testimonials, Embedded Google Map & Floating Mobile Action Bar**.

---

## 5. Design Preferences & Tech Stack
- **Color Palette:** Deep Espresso `#24120B`, Warm Ivory `#FBF7F0`, Burnished Gold `#D4AF37`, Saffron Spice Amber `#E07A1F`, Cardamom Green `#2E5A44` (Veg indicators).
- **Typography:** `Cormorant Garamond` (Royal Editorial Serif Display) + `Plus Jakarta Sans` (Clean Modern Body UI).
- **Stack:** React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Vite (configured with `base: './'` + `.github/workflows/deploy.yml` for GitHub Pages).

---

## 6. Website Wireframe Structure

```
+-------------------------------------------------------------------+
| [Dismissible] Weekend Rush Advisory Banner                        |
+-------------------------------------------------------------------+
| Great Sagar | Showcase · Menu · Party · Reservations · Visit |CTA |
+-------------------------------------------------------------------+
| HERO SPLIT                                                        |
|  [Left] VIP Road Anchor · Headline · Menu/Party/PDF CTAs          |
|  [Right] Copper Handi Chicken Biryani Visual + Live IST Time      |
|  [Strip] Specialty | 10-250+ Guests | Mon-Sat Rule | VIP Road     |
+-------------------------------------------------------------------+
| 01. SPATIAL SHOWCASE (Dark Espresso #24120B)                      |
|  [Toggle: Spatial Float / Editorial Grid]                         |
|  [6 Interactive Culinary Cards -> Opens Blurred Inspection Modal] |
+-------------------------------------------------------------------+
| 02. INTERACTIVE MENU & LIVE INQUIRY TRAY (Warm Ivory #FBF7F0)     |
|  [Category Tabs] [Search] [Veg Only] [Order Inquiry Tray Button]  |
|  [3-Col Dish Cards: Veg/Non-Veg + Price + Add to Order Inquiry]   |
|  [Download Menu PDF | Order on Swiggy | Order on Zomato]          |
+-------------------------------------------------------------------+
| 03. BULK & PARTY ORDER CALCULATOR (Dark Espresso #24120B)         |
|  [Event Type] [Guests/Kg Slider] [Protein] [Course Add-ons]       |
|  [Live Estimate Card -> WhatsApp Quote / Apply to Booking Form]   |
+-------------------------------------------------------------------+
| 04. SMART WEEKEND & SUNDAY BOOKING ASSISTANT (Warm Ivory #FBF7F0) |
|  [Table vs Party (Mon-Sat)] [Date Picker w/ Sat Tip & Sun Block]  |
+-------------------------------------------------------------------+
| 05. ABOUT US / HERITAGE STORY + TESTIMONIALS + GOOGLE MAP EMBED   |
|  [Dining Hall Photo + Buddi Lane Heritage + 3 Local Reviews]      |
|  [Contact Desk (+91 81499 50111 / 50777) + Embedded VIP Rd Map]   |
+-------------------------------------------------------------------+
| FOOTER: Great Sagar · Address · Hours · Menu PDF · Swiggy/Zomato  |
+-------------------------------------------------------------------+
```

---

## 7. GitHub Pages Deployment Steps
1. Push this repository to GitHub (`main` branch).
2. Open **Repository Settings → Pages → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` automatically builds `dist/` with relative asset paths (`base: './'`) and publishes your live site URL.
