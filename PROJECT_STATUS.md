# Cloud-Wardrobe — Project Status

## Current Phase: Phase 6 Complete

### Phase 6: Rental Booking & Request Management System
**Status:** Completed

#### Completed Work
- **MongoDB Models**:
  - `Rental` (`backend/src/models/Rental.js`): product, renter, owner references; start/end dates & duration; immutable backend-computed financial snapshots (`pricePerDaySnapshot`, `rentalChargesSnapshot`, `securityDepositSnapshot`, `deliveryChargeSnapshot`, `totalEstimatedPayableSnapshot`); statuses (`pending`, `accepted`, `rejected`, `cancelled`, `confirmed`, `active`, `completed`); `ownerResponse`, `cancellation`, and `statusHistory` timeline + compound indexes.
  - `Notification` (`backend/src/models/Notification.js`): in-app notifications for rental requests, acceptances (awaiting payment), rejections, and cancellations.
- **Availability, Concurrency & Double-Booking Prevention (`backend/src/services/rentalService.js`)**:
  - Validates `YYYY-MM-DD` date ranges, blocks past dates, enforces max 30-day duration, prevents self-rental, and blocks duplicate overlapping pending requests by the same renter.
  - Uses `runWithOptionalTransaction` (MongoDB transactions when replica set is available, graceful fallback on standalone MongoDB) combined with atomic conditional `Product.findOneAndUpdate` on `bookedRanges` so concurrent `accept` requests for overlapping dates cannot double-book.
  - Releases reserved dates atomically when an `accepted` (pre-payment) request is cancelled by the renter.
- **Backend APIs**:
  - `GET /api/rentals/availability/:productId`
  - Renter: `POST /api/rentals`, `GET /api/rentals/my`, `GET /api/rentals/history`, `GET /api/rentals/:id`, `PATCH /api/rentals/:id/cancel`
  - Owner: `GET /api/rentals/owner/incoming`, `PATCH /api/rentals/:id/accept`, `PATCH /api/rentals/:id/reject`
  - Notifications: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- **Frontend Integration**:
  - `ProductDetailsPage.jsx`: added `Request Rental` action (`POST /api/rentals`) alongside `Add to Cart` with self-rental prevention and status tracking link.
  - `RentalsSection.jsx` & `OwnerRequestsSection.jsx` wired into `CustomerDashboardPage.jsx` RENT (`My Rental Requests`, `Active Rentals`, `Upcoming Rentals`, `Rental History`) and LEND (`Incoming Rental Requests`, `Manage Rentals`) tabs.

#### Test Results
- **Backend tests** (`npm test` in `backend/`): 22/26 tests passed across 8 suites (0 failed); 4 DB-backed integration suites (Auth, Products, Rentals, Shop) were skipped because the local MongoDB service is stopped.
- **Frontend build** (`npm run build` in `frontend/`): Passed (`vite v5.4.21`, 1689 modules transformed, 0 errors).

#### Remaining Limitations
- Local MongoDB service was stopped during verification, so DB-backed integration tests in `auth.test.js`, `products.test.js`, `rentals.test.js`, and `shop.test.js` were skipped.
- Razorpay payment confirmation (`accepted -> confirmed`), 10% platform commission, refunds, and owner payouts belong to Phase 7.

---

### Phase 5: Customer Clothing Listing System
**Status:** Completed

#### Completed Work
- **MongoDB `Product` Model (`backend/src/models/Product.js`)**:
  - Owner reference (`User`), title, unique slug, category/categorySlug, gender, brand, size, condition, description, pricePerDay, securityDeposit, deliveryCharge, deliveryDetails, occasion/occasionSlug, images (`[{ url, publicId }]`), available & bookedRanges, listingStatus (`pending`, `approved`, `rejected`, `unavailable`, `archived`), approvalStatus (`pending`, `approved`, `rejected`), adminRemarks, reviewedBy/reviewedAt, and `pendingRevision` versioning fields + text/compound indexes.
- **Listing Approval & Revision Versioning Policy**:
  - New listings start as `pending` and never appear publicly before Admin approval.
  - Major edits on an already-approved listing preserve the approved public version untouched and store proposed changes in `pendingRevision` (blocking conflicting second pending revisions with `409 Conflict`).
  - Minor updates (`available`, `bookedRanges`) update directly without re-approval and cannot bypass major-edit rules.
  - Admin approval of a revision atomically publishes `proposedData` and cleans up replaced Cloudinary images; rejection records remarks and leaves the previously approved listing live.
- **Cloudinary Integration (`backend/src/services/cloudinaryService.js`, `backend/src/middleware/uploadMiddleware.js`)**:
  - Multer memory upload with JPEG/PNG/WebP and 5 MB / 5-file limits, Cloudinary stream upload, and safe asset cleanup. Returns `503` honestly when Cloudinary credentials are not configured.
- **Customer, Public & Admin Moderation APIs**:
  - Customer (`backend/src/routes/productRoutes.js`): `POST /api/products/upload-images`, `POST /api/products`, `GET /api/products/my/listings`, `GET /api/products/my/:id`, `PATCH /api/products/my/:id`, `POST /api/products/my/:id/revision`, `PATCH /api/products/my/:id/availability`, `DELETE /api/products/my/:id`.
  - Public: `GET /api/products` (pagination, filtering, sorting, approved+available only, safe owner info) and `GET /api/products/:idOrSlug`.
  - Admin Moderation (`backend/src/routes/adminModerationRoutes.js`): `GET /api/admin/listings`, `GET /api/admin/listings/revisions`, `GET /api/admin/listings/:id`, `PATCH /api/admin/listings/:id/approve`, `PATCH /api/admin/listings/:id/reject`, `PATCH /api/admin/listings/:id/revision/approve`, `PATCH /api/admin/listings/:id/revision/reject`.
- **Frontend Integration**:
  - Updated `productService.js`, `TrendingNow.jsx`, `NewlyAdded.jsx`, and `ProductDetailsPage.jsx` (with self-rental prevention) to use backend `/api/products` with clean development fallback to `MOCK_PRODUCTS` only when DB has no approved listings or API is offline.
  - Connected Customer LEND tab (`AddListingForm.jsx` with Cloudinary upload + edit/revision support, `MyListingsSection.jsx`, `CustomerDashboardPage.jsx`).

#### Test Results
- **Backend tests** (`npm test` in `backend/`): 18/21 tests passed across 6 suites (0 failed, 3 DB-backed integration tests skipped because local MongoDB service is stopped).
- **Frontend build** (`npm run build` in `frontend/`): Passed (`vite v5.4.21`, 1687 modules transformed, 0 errors).

#### Remaining Limitations
- Local MongoDB service was stopped during verification, so the 3 DB-backed integration suites (Auth, Shop, Products) were skipped.
- Cloudinary credentials in `backend/.env` are required for file uploads (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
- Rental booking workflow, Razorpay payments, 10% commission, payouts, and the full Admin Dashboard UI belong to upcoming phases.

---

### Phase 4: Customer Dashboard, Wishlist & Cart
**Status:** Completed

#### Completed Work
- **Unified Customer Dashboard (`CustomerDashboardPage.jsx`)**:
  - Top overview card with customer avatar/initials, name, email, phone, location, inline `ProfileEditor.jsx` (`PATCH /api/users/profile`), and real quick stats (Active Rentals, Wishlist Items, Cart Items, Listed Outfits).
  - Two separate tabs (`RENT` and `LEND`) inside the same authenticated customer dashboard, synced with URL query params (`?tab=rent|lend&section=...`).
  - **RENT Tab**: Active Rentals, Upcoming Rentals, Rental History, Payments & Refunds, Wishlist (`WishlistSection.jsx`), and Cart (`CartSection.jsx`).
  - **LEND Tab**: Add New Listing UI foundation (`AddListingForm.jsx` with 13 fields, validation, and Admin approval notice), My Listed Clothes, Pending Approval, Approved Listings, Rejected Listings, Incoming Rental Requests, Manage Rentals, My Earnings (`₹0` real data + 90%/10% breakdown), and Payout History.
- **Persistent Wishlist & Cart**:
  - Added backend Mongoose models `Wishlist` (`backend/src/models/Wishlist.js`) and `Cart` (`backend/src/models/Cart.js`) with unique per-customer ownership.
  - Added `backend/src/services/productCatalogService.js` (temporary server-side catalog snapshot mirroring `mockProducts.js`) for product validation, availability checks, and rental date-range validation.
  - Implemented protected customer-only APIs:
    - `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/:productId`
    - `GET /api/cart`, `POST /api/cart`, `PATCH /api/cart/:productId`, `DELETE /api/cart/:productId`
  - Added `ShopContext.jsx` and wired `ProductCard.jsx`, `ProductDetailsPage.jsx`, `Navbar.jsx`, `MobileBottomNav.jsx`, `WishlistPage.jsx`, and `CartPage.jsx`.

#### Test Results
- **Backend tests** (`npm test` in `backend/`): 17/17 tests passed across 4 suites (0 failed, 0 skipped), including MongoDB-backed Auth, Profile, Wishlist, and Cart integration tests.
- **Frontend build** (`npm run build` in `frontend/`): Passed (`vite v5.4.21`, 1686 modules transformed, 0 errors).

#### Remaining Limitations
- Product catalog validation on the backend uses a temporary catalog snapshot (`productCatalogService.js`) mirroring `mockProducts.js` until the `Product` Mongoose model and listing persistence are implemented.
- `AddListingForm.jsx` is a validated UI foundation; listing submission, Cloudinary image uploads, and Admin moderation will be implemented in upcoming phases.
- Cart displays estimated rental charges, refundable security deposit, and delivery charges separately and is not a confirmed booking; rental booking & Razorpay checkout belong to Phases 5–6.

---

### Phase 3: Authentication & Backend Foundation
**Status:** Completed

#### Completed Work
- Built Express.js + Mongoose backend foundation (`backend/src/app.js`, `backend/src/server.js`, `backend/src/config/{env,db}.js`).
- Implemented `User` Mongoose model (`backend/src/models/User.js`) with `customer` and `admin` roles only, normalized unique email, bcryptjs password hashing, account status, address subdocument, and password reset token fields + indexes.
- Implemented JWT HTTP-only cookie authentication, `authenticate` & `authorizeRoles` middleware, `express-validator` request validation, `express-rate-limit` on login and password reset endpoints, and safe error handling.
- Implemented Nodemailer email service (`backend/src/services/emailService.js`) with honest status reporting when SMTP credentials are not configured.
- Added controlled admin seed script (`backend/src/utils/seedAdmin.js`); public admin registration is disabled.
- Implemented backend API endpoints:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
  - `POST /api/auth/forgot-password`
  - `POST /api/auth/reset-password`
  - `PATCH /api/auth/change-password`
  - `PATCH /api/users/profile`
- Integrated frontend authentication (`AuthContext.jsx`, `api.js` with `withCredentials: true`, `ProtectedRoute.jsx`, `AuthLayout.jsx`) and built `LoginPage.jsx` (Customer + Admin portal), `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, and `ResetPasswordPage.jsx`.
- Updated `Navbar.jsx`, `MobileBottomNav.jsx`, `PlaceholderRoutePage.jsx`, and `App.jsx` with role-based route protection (`/dashboard`, `/wishlist`, `/cart`, `/admin`).

#### Setup Instructions (Backend)
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `SMTP_*`, and `ADMIN_SEED_*`.
2. Start MongoDB, then run `npm run seed:admin` inside `backend/` to create the initial admin account.
3. Run `npm run dev` in `backend/` (port `5000`) and `npm run dev` in `frontend/` (port `5173`).

#### Test Results
- `npm run build` in `frontend/` passed (`vite v5.4.21`, 1678 modules transformed, 0 errors).
- `npm test` in `backend/` ran 8 tests across 2 suites: 7 validation/security tests passed, 0 failed, 1 DB-backed integration test skipped because the local MongoDB service is stopped.

#### Remaining Limitations
- Local MongoDB service was stopped during verification, so the DB-backed integration test in `backend/tests/auth.test.js` was skipped.
- SMTP credentials are placeholders in `.env.example`; password reset emails require configuring `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` in `backend/.env`.

---

### Phase 2: Product Listing, Filters, Sorting & Product Details
**Status:** Completed

#### Completed Work
- Created centralized 14-item mock product dataset (`src/data/mockProducts.js`) covering sarees, lehengas, dresses, gowns, sherwanis, suits, jackets, casual wear, and accessories, with `bookedRanges`, security deposits, delivery charges, and owner metadata.
- Created abstracted data access layer (`src/services/productService.js`) with combined filtering, sorting, availability date-range checking, and related-products lookup for seamless backend replacement in Phase 3.
- Updated `mockHomepageData.js` to source `TRENDING_PRODUCTS` and `NEWLY_ADDED_PRODUCTS` from `MOCK_PRODUCTS`.
- Refined `ProductCard.jsx` with fallback image handling and consistent `3:4` aspect ratio.
- Built reusable `FilterSidebar.jsx` supporting Category, Gender, Size, Rental Price Range, Condition, Occasion, and Availability Dates.
- Built responsive `ProductListingPage.jsx`:
  - Desktop: breadcrumbs, left filter sidebar, 4-column product grid, sorting dropdown, active filter chips, and Clear All.
  - Mobile: 2-column product grid, filter drawer, and sort control.
  - Synced with URL query params (`?category=`, `?occasion=`, `?search=`, `?sort=`) and includes loading skeleton and empty states.
- Built responsive `ProductDetailsPage.jsx`:
  - Breadcrumbs, multi-image gallery with thumbnails and arrow controls, size/condition/gender/brand details, rental date selection with overlap validation, separate Rental Charges / Refundable Security Deposit / Delivery Charge / Total Payable breakdown, Rent Now summary modal, Wishlist toggle, Owner card, and Related Products grid.
- Updated `App.jsx` to mount `ProductListingPage` at `/products` and `ProductDetailsPage` at `/products/:id`.

#### Key Files Created / Modified
- Created: `frontend/src/data/mockProducts.js`, `frontend/src/services/productService.js`, `frontend/src/components/product/FilterSidebar.jsx`, `frontend/src/pages/ProductListingPage.jsx`, `frontend/src/pages/ProductDetailsPage.jsx`
- Modified: `frontend/src/data/mockHomepageData.js`, `frontend/src/components/product/ProductCard.jsx`, `frontend/src/App.jsx`, `PROJECT_STATUS.md`

#### Test Results
- `npm run build` in `frontend/` passed (`vite v5.4.21`, 1611 modules transformed, 0 errors).

#### Remaining Limitations (To Be Addressed in Upcoming Phases)
- Product data, wishlist toggles, and date availability currently run on client-side mock data (`MOCK_PRODUCTS`).
- `Rent Now` opens a booking summary preview; actual rental creation, owner self-rental prevention, and Razorpay payment verification will be implemented in Phases 3–6.

---

### Phase 1: Project Structure, Design System, Reusable Components & Homepage
**Status:** Completed

#### Completed Work
- Initialized Git repository and organized `frontend/` and `backend/` directory structure.
- Added `.gitignore`, `frontend/.env.example`, and `backend/.env.example` (no real credentials).
- Configured React + Vite + Tailwind CSS + React Router + Axios + Lucide React in `frontend/`.
- Implemented Cloud-Wardrobe design system:
  - Colors: Ivory (`#FAF7F2`), Forest Green (`#1B3B2B`), Champagne Gold (`#C5A059`), Charcoal (`#292929`), White (`#FFFFFF`).
  - Typography: `Playfair Display` (headings) and `DM Sans` (navigation, product details, body).
- Built reusable layout & UI components:
  - `AnnouncementBar`, `Navbar` (desktop + mobile sticky search), `CategoryNav`, `MobileBottomNav`, `Footer`, `MainLayout`.
  - `HeroCarousel`, `PromoBanner`, `SectionHeader`, `ProductCard`, `ProductGrid`.
- Built complete 13-section responsive homepage (`HomePage.jsx`) using temporary presentation data (`src/data/mockHomepageData.js`).
- Added temporary route shells in `App.jsx` for Phase 2–6 pages so navigation has no broken links.

#### Key Files Created
- `.gitignore`
- `frontend/.env.example`, `backend/.env.example`
- `frontend/package.json`, `frontend/vite.config.js`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/index.html`, `frontend/src/index.css`
- `frontend/src/data/mockHomepageData.js`
- `frontend/src/components/layout/{AnnouncementBar,Navbar,CategoryNav,MobileBottomNav,Footer,MainLayout}.jsx`
- `frontend/src/components/common/{HeroCarousel,PromoBanner,SectionHeader}.jsx`
- `frontend/src/components/product/{ProductCard,ProductGrid}.jsx`
- `frontend/src/components/home/{ShopByCategory,TrendingNow,ShopByOccasion,NewlyAdded,HowRentingWorks,LendYourClothes,TestimonialsSection,NewsletterSection}.jsx`
- `frontend/src/pages/{HomePage,PlaceholderRoutePage}.jsx`
- `frontend/src/{App,main}.jsx`

#### Test Results
- `npm run build` in `frontend/` passed (`vite v5.4.21`, 1606 modules transformed, 0 errors).

#### Pending Tasks (Next Phases)
- Phase 7: Razorpay test mode integration, 10% commission tracking, refunds, payouts, and Admin dashboard.
- Phase 8: Integration testing, responsiveness audit, and bug fixes.
