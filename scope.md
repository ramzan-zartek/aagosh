# Aagosh — Scope Document

Event Marketplace Platform for vendor and venue discovery. Brand name in all user-facing communications: **EZvenues**.

---

## 1. Overview

Aagosh is a scalable vendor and venue discovery platform that allows users to search by service category, filter by location, contact vendors directly, or use a concierge service. The platform is SEO-first — server-rendered pages with structured data for organic growth.

### Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl
- **Backend:** Django 5.2+, Django REST Framework, PostgreSQL
- **Auth:** Mobile OTP for users (fixed 123456, MSG91 later), email/password for vendors and admins
- **Storage:** Local dev, AWS S3 in production
- **Notifications:** Email (vendor lead alerts, admin alerts)

### Multi-City

Data model supports multiple cities from day one (city field on venues/vendors). UI is single-city initially — no city-switching UI or cross-city search.

---

## 2. User Roles

| Role   | Auth Method              | Access                                                        |
| ------ | ------------------------ | ------------------------------------------------------------- |
| Guest  | None                     | Browse venues/vendors, see listings (no contact info)         |
| User   | Mobile OTP (123456 fixed)| View contact info, submit leads, concierge requests           |
| Vendor | Email + password         | Manage own listings (pending admin approval)                  |
| Admin  | Email + password         | Full platform control                                         |

---

## 3. Core Entities

### Venue

Location-based listing representing high-value bookings.

**Sub-categories:**
- Wedding Halls
- Banquet Halls
- Convention Centers
- Beach Venues
- Backwater Resorts
- Destination Wedding Resorts
- Temple/Mosque/Church Event Halls

**Fields:** title, description, category, sub-category, city, contact (phone, WhatsApp, email), gallery images, budget range, capacity, rooms available, rating, amenities, status (draft/pending/published/rejected)

**Filters:** budget range, capacity, rooms available, rating

### Vendor

Service-based listing.

**Categories and sub-categories:**

- **Photography & Media:** Event Photographers, Event Videographers, Drone Services, Live Streaming Services
- **Beauty & Styling:** Bridal Makeup Artists, Groom Stylists, Mehendi Artists, Hair Stylists
- **Decor & Design:** Event Decorators, Floral Designers, Stage Designers, Light and Sound
- **Food & Hospitality:** Caterers
- **Entertainment:** DJs, Live Bands, Classical Musicians, MC/Anchors, Choreographers
- **Other Essentials:** Event Managers, Invitation Designers, Return Gift Suppliers, Rental Services (chairs, cutlery, mandap)

**Fields:** title, description, category, sub-category, city, contact (phone, WhatsApp, email), gallery images, budget range, rating, verified status, services offered, status (draft/pending/published/rejected)

**Filters:** budget range, rating, verified

### Lead

Tracks every contact interaction between users and venues/vendors.

**Fields:** user, venue/vendor, method (call/WhatsApp/concierge), timestamp, concierge requirements (if applicable), status (for concierge: new/in-progress/closed)

### Category

Hierarchical: type (venue/vendor) → category → sub-category. Admin-managed, supports reordering and future expansion.

### City

Single city initially. Model supports adding more cities later with an active/inactive flag.

---

## 4. Notifications

- **Vendor email on lead:** "A person with phone number X and name Y has enquired about service Z, category P, at date/time. This lead is brought to you by EZvenues."
- **Admin email on concierge request:** User details + requirements summary
- **Admin notification on new vendor registration:** Vendor details for approval review

---

## 5. Public Site

### Pages

**Homepage**
- Hero section with search (by category + city)
- Featured venues and vendors
- Category browsing (venue types, vendor types)
- Admin-controlled banners

**Listing Pages (Venues / Vendors)**
- Filterable, paginated list view
- Venue filters: budget range, capacity, rooms available, rating
- Vendor filters: budget range, rating, verified
- Sort by: rating, popularity, newest
- SEO-optimized URLs and metadata

**Detail Page (Venue / Vendor)**
- Gallery, description, amenities/services
- Contact section (phone + WhatsApp) — hidden until user logs in
- "Get Lowest Rate" button → concierge popup
- Related/similar listings

**Auth**
- Login/register via mobile number + OTP
- Triggered when user tries to view contact info
- Minimal friction — no profile setup required

### Lead Generation Flow

1. **Call/WhatsApp:** User clicks → prompted to log in if not authenticated → contact info revealed → lead logged in admin
2. **Get Lowest Rate (Concierge):** User clicks → popup explaining the concierge service → user fills requirements form → email notification to admin → admin manually follows up with venues/vendors and contacts user with best options

### SEO

- Server-rendered pages (Next.js SSR/SSG)
- Unique meta titles/descriptions per category, sub-category, and listing
- Clean URL structure: `/venues/wedding-halls`, `/vendors/photographers`
- Structured data (JSON-LD) for listings

---

## 6. Vendor Portal

### Auth
- Email + password registration and login
- New vendor registration requires admin approval before portal access

### Dashboard
- Overview: total leads received, profile views, listing status (draft/pending/published)

### Listing Management
- Create listing: title, description, category/sub-category, city, contact details, gallery images, pricing/budget range, capacity (venues), amenities/services
- Edit existing listing
- All creates and edits go into **pending** status until admin approves
- Vendor sees current status: draft, pending review, published, rejected (with reason)

### Lead Inbox
- View leads from public site (who enquired, when, which listing)
- Read-only

### Profile
- Business name, contact person, email, phone
- Password change

---

## 7. Admin Panel

### Auth
- Email + password login

### Dashboard
- Key metrics: total users, vendors, venues, leads (today/week/month)
- Recent activity feed (new registrations, pending approvals, new leads)

### User Management
- View registered users list (name, phone, registration date, last login)
- Search/filter users

### Vendor Management
- View all vendors (status filter: pending, approved, rejected)
- Approve/reject vendor registrations (with reason for rejection)
- View and edit vendor profiles

### Listing Management
- View all listings across venues and vendors
- Filter by: status (pending/published/rejected), category, city
- Approve/reject listing submissions and edits (with reason)
- Edit any listing directly
- Add new listings on behalf of vendors

### Category Management
- Add/edit/delete venue and vendor categories and sub-categories
- Reorder categories

### Lead Tracking
- View all leads: which user revealed which vendor/venue contact, timestamp, method
- Concierge requests with user requirements and status (new/in-progress/closed)
- Export leads

### Banner Management
- Add/edit/remove homepage banners
- Set banner order, link, active/inactive status

### City Management
- Add/edit cities
- Set active city

### Content Management
- Static pages (about, terms, privacy, contact)
