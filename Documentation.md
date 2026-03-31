# YUMDUT Complete Project Documentation

## 1. Project Scope
YUMDUT is a full-stack multi-role commerce platform split into:
- `yumdut_frontend` (Next.js, React, TypeScript): buyer, seller, and admin web interfaces.
- `yumdut_backend` (NestJS, Prisma, PostgreSQL): API, business rules, auth, payments, shipping, notifications, wallet, CMS.

## 2. High-Level Architecture
## 2.1 Frontend (Next.js App Router)
- UI routing is under `src/app/**/page.tsx`.
- Global app wrapper: `src/app/layout.tsx` + `src/app/ClientLayoutWrapper.tsx`.
- Session/role state: `src/contexts/AdminAuthContext.tsx` and `src/contexts/ClientAuthContext.tsx`.
- API client: `src/lib/api.ts` (`withCredentials: true`, cookie-based auth).

## 2.2 Backend (NestJS)
- API prefix/version: `/api/v1/...`.
- Auth from cookie token using JWT strategy (`JwtGuard`, `RolesGuard`, status guards).
- Data layer: Prisma ORM (`prisma/schema.prisma`) with PostgreSQL.
- Major integrations: Razorpay, Shiprocket, Firebase FCM, email templates + mail service.

## 3. Roles and Access Model
- `admin`: complete platform administration and reporting.
- `operator`: operational management (similar to admin for many modules).
- `seller`: seller onboarding, catalog, live/reels, wallet, order processing.
- `buyer`: browse/search, cart/checkout, orders, profile, notifications.
- guest: temporary buyer session supported and merged on signup/signin.

## 4. Navigation Flow (End-to-End)
## 4.1 Public/Buyer Flow
1. Home (`/`) -> Explore/Search (`/explore`, `/search`) -> Product (`/products/[slug]`).
2. Add to cart (`/cart`) -> Checkout/Payment via backend order APIs.
3. Track/manage orders (`/orders`, `/orders/[orderDetails]`) with cancel/return pages.
4. Profile updates (`/profile`, `/address`) and notifications (`/notifications`).

## 4.2 Auth Flow
1. Buyer/Seller login: `/sign-in`, register: `/sign-up`, forgot/reset password: `/forgot-password`.
2. Admin/Operator login: `/admin/login`, reset flow: `/admin/forgot-password`.
3. Frontend calls `/auth/signin`, `/auth/signup`, `/auth/forgot-password`, `/auth/reset-password`.
4. Backend sets HTTP-only cookie `token`, then frontend reads user via `/users/me`.

## 4.3 Seller Flow
1. Seller registration and approval (`/seller-registration`, `/approval`).
2. Seller workspace: catalogue, product create/edit, store front, reels/live.
3. Seller order and payout management: `seller/my-orders`, `seller/my-wallet`.
4. Backend modules involved: `seller`, `seller-product`, `orders`, `wallet`, `delivery`, `reels`, `live`.

## 4.4 Admin Flow
1. Admin dashboard (`/admin/dashboard`) for totals, trends, and operations.
2. Master data: categories, attributes, coupons, FAQs, pages, menus, blocked keywords.
3. Operational data: orders, return-orders, payout-management, wallets, notifications.
4. Account governance: buyers, sellers, operators, user-account, product-review/request.

## 5. Frontend Route Coverage
Current route scan shows:
- Total pages: `93`
- Public pages: `27`
- Seller pages: `15`
- Admin pages: `51`

Authoritative route inventory:
- `docs/frontend-routes.json`
- `docs/FRONTEND_PROJECT_DOCUMENTATION.md`

## 6. Backend API Coverage
Backend active route inventory (from controller scan):
- Total endpoints: `254`
- Base path/version: `/api/v1`

Authoritative endpoint docs:
- `yumdut_backend/docs/API_FUNCTIONALITY_DOCUMENTATION.md`

## 7. Core Business Flows
## 7.1 Product Lifecycle
Create/approve/manage products (admin/seller), attach media, assign category/attributes, expose on customer listing/search pages.

## 7.2 Order Lifecycle
Cart -> checkout -> order creation -> payment -> webhook/cron reconciliation -> seller processing -> delivery tracking -> return/refund handling.

## 7.3 Wallet and Payout
Seller earnings are tracked via wallet transactions; seller withdrawal requests are reviewed and approved by admin workflows.

## 7.4 Content and Discovery
Dynamic pages, menus, reels/live content, search indexing, and category/subcategory exploration support discovery and conversion.

## 8. Component Usage (1–2 Line Each)
## 8.1 App/Core Components
- `src/app/ClientLayoutWrapper.tsx`: Chooses layout/auth shell based on route type (admin vs client vs auth pages).
- `src/app/layout.tsx`: Root HTML/body wrapper, global styles, global toaster.
- `src/lib/api.ts`: Axios instance with base URL + cookie auth + 401 interception logic.
- `src/lib/common.ts`: Shared formatting, validation, encryption/decryption, and utility helpers used across pages.

## 8.2 Auth/Guard Components
- `src/contexts/AdminAuthContext.tsx`: Admin/operator session management and auth actions.
- `src/contexts/ClientAuthContext.tsx`: Buyer/seller auth state, profile hydration, and client auth actions.
- `src/components/adminComponents/AdminLayout/page.tsx`: Redirects unauthenticated admin users to login.
- `src/components/adminComponents/AuthGuard.tsx`: Protects admin-rendered children based on auth presence.
- `src/components/clientComponents/ValidSellerGuard.tsx`: Enforces seller role + approval before seller pages render.

## 8.3 Client Navigation/UI Components
- `src/components/clientComponents/ClientHeader/ClientHeader.tsx`: Top navigation, profile menu, notification entry, role-aware links.
- `src/components/clientComponents/ClientFooter/ClientFooter.tsx`: Footer links and branding for public/client pages.
- `src/components/clientComponents/ClientSidebar/ClientSidebar.tsx`: Mobile/side navigation for client and seller quick actions.
- `src/components/clientComponents/searchComponent/SearchPage.tsx`: Search experience with filters, recent/popular terms, and paginated results.
- `src/components/clientComponents/ReelsView/ReelsView.tsx`: Customer reels feed rendering and interaction flow.

## 8.4 Buyer Experience Components
- `src/components/HomePage/HomePage.tsx`: Home surface composition (hero, categories, sections).
- `src/components/ExplorePage/ExplorePage.tsx`: Category/subcategory guided product discovery flow.
- `src/components/ProductDetailsComponent/NewProductDetailsComponent.tsx`: Product detail page UI and action wiring.
- `src/components/CommonComponent/ProductDetailsComponent/ProductDetailsComponent.tsx`: Shared product details display logic.
- `src/components/CategoryList/CategoryList.tsx`: Renders category browsing blocks used in discovery pages.

## 8.5 Seller/Admin Experience Components
- `src/components/adminComponents/dashboardComponent/AdminSidebar.tsx`: Admin navigation menu and module access.
- `src/components/adminComponents/dashboardComponent/AdminHeader.tsx`: Admin header actions, profile controls, and context UI.
- `src/components/adminComponents/MenuComponent.tsx`: Admin menu type/item management UI linked to menu APIs.
- `src/components/adminComponents/CAtegoryComponent.tsx`: Category CRUD UI with media and hierarchy support.
- `src/components/adminComponents/UserFormDetailsComponent.tsx`: User/seller/operator form and account details management.

## 8.6 Shared Building Blocks
- `src/components/CommonComponent/CommonInput/CommonInput.tsx`: Reusable controlled input with validation/error styles.
- `src/components/CommonComponent/CommonModal/CommonModal.tsx`: Generic modal shell reused for confirmations/forms.
- `src/components/CommonComponent/ImageGallery/ImageGallery.tsx`: Image preview/manage component for media workflows.
- `src/components/CommonComponent/CommonEditor/CommonEditor.tsx`: Rich text content editing used in CMS/settings screens.
- `src/components/ui/*`: low-level reusable UI primitives (button, dialog, input, label, tooltip, table).

## 9. Frontend -> Backend API Mapping Snapshot
Most frequently used endpoints from frontend source scan:
- `/admin-settings` (global/app/payment/seo configuration screens)
- `/users/me`, `/auth/signin`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`
- `/category`, `/attributes`, `/product`, `/orders/*`, `/wallet/*`, `/notification/*`
- `/search`, `/customer/reels`, `/seller/store-front`, `/seller/categories`, `/seller/attributes`

Detailed usage mapping files:
- `docs/frontend-api-usage.json`
- `docs/frontend-api-summary.json`

## 10. Integrations
- Razorpay: payment initiation, verification, webhook processing, refund flow.
- Shiprocket: pickup/address sync, order creation, AWB assignment, tracking.
- Firebase FCM: device token registration + push notification delivery.
- Mail service: auth mails, order updates/invoices, operational email notifications.

## 11. Environment and Configuration
Frontend env keys are defined in `.env` with `NEXT_PUBLIC_*` settings for backend URL, firebase keys, encryption keys, and payment key IDs.
Backend env defines DB connection, JWT/cookie behavior, media paths, mail settings, and webhook/payment secrets.

## 12. File References for Detailed Docs
- Frontend detailed doc: `docs/FRONTEND_PROJECT_DOCUMENTATION.md`
- Frontend routes: `docs/frontend-routes.json`
- Frontend API usage: `docs/frontend-api-summary.json`
- Backend detailed doc: `../yumdut_backend/docs/API_FUNCTIONALITY_DOCUMENTATION.md`

## 13. Maintenance Notes
When adding new pages/components/endpoints, update the corresponding route/API summary JSON and append the flow and component section here so this stays the single source of truth.
