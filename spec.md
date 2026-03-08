# PhoneSub - Smartphone Subscription & EMI Store

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- **Smartphone catalog** with product listings (iPhone, Samsung, OnePlus models)
- **EMI/Subscription plan system**: No-cost EMI options (3, 6, 9, 12 month tenures) and monthly subscription plans starting at ₹999/month
- **Product detail page**: Device specs, EMI breakdown, damage protection details, ownership terms
- **EMI calculator**: Interactive calculator showing monthly installment based on selected device and tenure
- **Cart & Checkout flow**: Add to cart, review order, Stripe-based payment in INR
- **Subscription management dashboard**: Active plan, renewal date, device status, upgrade eligibility
- **User auth**: Login/register to access dashboard and checkout
- **Admin panel**: Manage products (add/edit/remove), view all orders/subscriptions, set pricing
- **Payment success/failure pages**: Post-Stripe redirect confirmation screens

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

### Backend (Motoko)
1. **Product catalog**: CRUD for smartphone products with fields: name, brand, model, storage variants, colors, base price (₹), image URL, specs (RAM, display, camera, battery), isAvailable
2. **EMI plan system**: Per-product EMI options with tenure months (3/6/9/12), monthly amount, total cost, processing fee, damage protection fee (monthly); no-cost EMI flag
3. **Subscription plans**: Monthly subscription tiers (Basic ₹999, Standard ₹1499, Premium ₹1999) mapped to device categories
4. **Cart**: Per-user cart with product + plan selection
5. **Orders**: Order records with user, product, plan type (EMI/subscription), tenure, amount, Stripe payment ID, status (pending/active/completed/cancelled)
6. **Stripe integration**: INR currency, create checkout session, handle webhook for payment confirmation
7. **Auth**: Role-based (user/admin) via authorization component
8. **Admin APIs**: Product CRUD, order listing, subscription listing, revenue summary

### Frontend
1. **Home/Landing page**: Hero banner with "Own Latest Smartphones from ₹999/month", brand logos, top offers, trust badges (No upfront cost, Yearly upgrade, Damage protection)
2. **Product listing page** (`/store`): Filter by brand/price/tenure, product grid cards with EMI from price
3. **Product detail page** (`/product/:id`): Image gallery, specs, EMI plan selector, tenure picker, monthly breakdown, "Add to Cart" / "Get on EMI" CTA
4. **EMI Calculator** (inline on product page + standalone): Slider for tenure, shows monthly EMI, total cost, savings vs outright purchase
5. **Cart page**: Selected items with plan summary, total monthly outflow
6. **Checkout page**: Stripe payment in INR, address collection
7. **Payment success/failure pages**
8. **User dashboard** (`/dashboard`): Active subscription/EMI status, device info, next payment date, upgrade CTA
9. **Admin panel** (`/admin`): Product management table, orders table, revenue cards
10. **Navigation**: Top nav with logo, Store, Calculator, Login/Dashboard links
