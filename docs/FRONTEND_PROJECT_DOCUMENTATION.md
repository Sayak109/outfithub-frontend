# YUMDUT Frontend: Project Documentation

## 1. Project Overview
- Framework: Next.js App Router + React + TypeScript
- Styling/UI: global CSS + Tailwind utilities + custom component library under src/components
- API communication: Axios wrapper in src/lib/api.ts
- Authentication model: Cookie-based session with frontend role-aware wrappers
- App type: Multi-portal commerce frontend (Public + Seller + Admin)

## 2. Tech Stack and Runtime
- Next.js: next@16
- React: react@19
- State model: React context + local component state (no Redux)
- Charts: apexcharts, react-apexcharts
- Rich text: CKEditor + Plate packages
- Forms: react-hook-form
- Notifications: react-hot-toast + Firebase messaging

### NPM Scripts
- npm run dev -> Next dev server on port 3030
- npm run build -> Production build
- npm run start -> Start on port 3069
- npm run lint -> Lint checks
- postbuild -> generate sitemap (next-sitemap)

## 3. Application Architecture
### 3.1 App Router Structure
- Route files are in src/app/**/page.tsx
- Shared root layout: src/app/layout.tsx
- Client-side wrapper: src/app/ClientLayoutWrapper.tsx

### 3.2 Layout Switching
ClientLayoutWrapper chooses wrappers by pathname:
- Admin auth pages (/admin/login, /admin/forgot-password): admin auth provider + theme only
- Admin pages (/admin/**): admin auth provider + admin shell
- Client auth pages (/sign-in, /sign-up, /forgot-password): client auth provider without default shell
- All other pages: client auth provider + client shell

### 3.3 Auth and Guard Layers
- Admin auth context: src/contexts/AdminAuthContext.tsx
- Client auth context: src/contexts/ClientAuthContext.tsx
- Guard components:
  - src/components/adminComponents/AdminLayout/page.tsx
  - src/components/adminComponents/AuthGuard.tsx
  - src/components/clientComponents/ValidSellerGuard.tsx

## 4. API Integration Pattern
- Base URL uses env: NEXT_PUBLIC_BACKEND_URL + NEXT_PUBLIC_API_SLUG
- API client: src/lib/api.ts
- withCredentials enabled for cookie session
- 401 interceptor handles redirect/logout behavior

## 5. Frontend Route Catalog
Total pages discovered: 93
- Public pages: 27
- Seller pages: 15
- Admin pages: 51


### Public Routes
| Route | File |
|---|---|
| / | src/app/page.tsx |
| /[slug] | src/app/[slug]/page.tsx |
| /account-policy | src/app/account-policy/page.tsx |
| /address | src/app/address/page.tsx |
| /approval | src/app/approval/page.tsx |
| /cart | src/app/cart/page.tsx |
| /contact-us | src/app/contact-us/page.tsx |
| /demo-payment | src/app/demo-payment/page.tsx |
| /download-app | src/app/download-app/page.tsx |
| /downloadapp2 | src/app/downloadapp2/page.tsx |
| /explore | src/app/explore/page.tsx |
| /explore/[slug] | src/app/explore/[slug]/page.tsx |
| /explore/[slug]/[subcategory] | src/app/explore/[slug]/[subcategory]/page.tsx |
| /faq | src/app/faq/page.tsx |
| /forgot-password | src/app/forgot-password/page.tsx |
| /live | src/app/live/page.tsx |
| /notifications | src/app/notifications/page.tsx |
| /orders | src/app/orders/page.tsx |
| /orders/[orderDetails] | src/app/orders/[orderDetails]/page.tsx |
| /orders/cancel-order/[cancelorder] | src/app/orders/cancel-order/[cancelorder]/page.tsx |
| /orders/return-order/[returnorder] | src/app/orders/return-order/[returnorder]/page.tsx |
| /page/[slug] | src/app/page/[slug]/page.tsx |
| /products/[slug] | src/app/products/[slug]/page.tsx |
| /profile | src/app/profile/page.tsx |
| /search | src/app/search/page.tsx |
| /sign-in | src/app/sign-in/page.tsx |
| /sign-up | src/app/sign-up/page.tsx |

### Seller Routes
| Route | File |
|---|---|
| /seller/catalogue | src/app/seller/catalogue/page.tsx |
| /seller/create-pickup-location | src/app/seller/create-pickup-location/page.tsx |
| /seller/create-product | src/app/seller/create-product/page.tsx |
| /seller/dashboard | src/app/seller/dashboard/page.tsx |
| /seller/live | src/app/seller/live/page.tsx |
| /seller/my-orders | src/app/seller/my-orders/page.tsx |
| /seller/my-orders/[orderid] | src/app/seller/my-orders/[orderid]/page.tsx |
| /seller/my-orders/cancel-order/[cancelorder] | src/app/seller/my-orders/cancel-order/[cancelorder]/page.tsx |
| /seller/my-orders/process-order/[processorder] | src/app/seller/my-orders/process-order/[processorder]/page.tsx |
| /seller/my-wallet | src/app/seller/my-wallet/page.tsx |
| /seller/reels | src/app/seller/reels/page.tsx |
| /seller/reels/[id] | src/app/seller/reels/[id]/page.tsx |
| /seller/store-front | src/app/seller/store-front/page.tsx |
| /sellerprofile/[sellerid] | src/app/sellerprofile/[sellerid]/page.tsx |
| /seller-registration | src/app/seller-registration/page.tsx |

### Admin Routes
| Route | File |
|---|---|
| /admin/attributes | src/app/admin/attributes/page.tsx |
| /admin/attributes/[id] | src/app/admin/attributes/[id]/page.tsx |
| /admin/blocked-keywords | src/app/admin/blocked-keywords/page.tsx |
| /admin/buyer | src/app/admin/buyer/page.tsx |
| /admin/buyer/[id] | src/app/admin/buyer/[id]/page.tsx |
| /admin/categories | src/app/admin/categories/page.tsx |
| /admin/categories/[id] | src/app/admin/categories/[id]/page.tsx |
| /admin/coupon | src/app/admin/coupon/page.tsx |
| /admin/dashboard | src/app/admin/dashboard/page.tsx |
| /admin/faqs | src/app/admin/faqs/page.tsx |
| /admin/faqs/[id] | src/app/admin/faqs/[id]/page.tsx |
| /admin/forgot-password | src/app/admin/forgot-password/page.tsx |
| /admin/live | src/app/admin/live/page.tsx |
| /admin/live/[id] | src/app/admin/live/[id]/page.tsx |
| /admin/login | src/app/admin/login/page.tsx |
| /admin/log-report | src/app/admin/log-report/page.tsx |
| /admin/menu | src/app/admin/menu/page.tsx |
| /admin/menu/[id] | src/app/admin/menu/[id]/page.tsx |
| /admin/notification | src/app/admin/notification/page.tsx |
| /admin/notification/app-notification | src/app/admin/notification/app-notification/page.tsx |
| /admin/notification/create-email-notification | src/app/admin/notification/create-email-notification/page.tsx |
| /admin/notification/create-notification | src/app/admin/notification/create-notification/page.tsx |
| /admin/notification/email-notification | src/app/admin/notification/email-notification/page.tsx |
| /admin/operator | src/app/admin/operator/page.tsx |
| /admin/operator/[id] | src/app/admin/operator/[id]/page.tsx |
| /admin/order-return | src/app/admin/order-return/page.tsx |
| /admin/orders | src/app/admin/orders/page.tsx |
| /admin/orders/[orderdetails] | src/app/admin/orders/[orderdetails]/page.tsx |
| /admin/pages | src/app/admin/pages/page.tsx |
| /admin/pages/addedit | src/app/admin/pages/addedit/page.tsx |
| /admin/payout-management | src/app/admin/payout-management/page.tsx |
| /admin/product-request | src/app/admin/product-request/page.tsx |
| /admin/product-review | src/app/admin/product-review/page.tsx |
| /admin/product-review/[id] | src/app/admin/product-review/[id]/page.tsx |
| /admin/products | src/app/admin/products/page.tsx |
| /admin/products/create-product | src/app/admin/products/create-product/page.tsx |
| /admin/profile | src/app/admin/profile/page.tsx |
| /admin/reels | src/app/admin/reels/page.tsx |
| /admin/reels/[id] | src/app/admin/reels/[id]/page.tsx |
| /admin/return-orders | src/app/admin/return-orders/page.tsx |
| /admin/return-orders-percentage | src/app/admin/return-orders-percentage/page.tsx |
| /admin/seller | src/app/admin/seller/page.tsx |
| /admin/seller/[id] | src/app/admin/seller/[id]/page.tsx |
| /admin/settings | src/app/admin/settings/page.tsx |
| /admin/settings/app-settings | src/app/admin/settings/app-settings/page.tsx |
| /admin/settings/delivery-settings | src/app/admin/settings/delivery-settings/page.tsx |
| /admin/settings/general-settings | src/app/admin/settings/general-settings/page.tsx |
| /admin/settings/payment-settings | src/app/admin/settings/payment-settings/page.tsx |
| /admin/settings/seo-settings | src/app/admin/settings/seo-settings/page.tsx |
| /admin/user-account | src/app/admin/user-account/page.tsx |
| /admin/wallet | src/app/admin/wallet/page.tsx |

## 6. Backend Endpoint Usage from Frontend
Total unique backend endpoints referenced from frontend code: 37

| Backend Endpoint | HTTP Method(s) | Usage Count | Primary References |
|---|---|---|---|
| /admin-settings | POST,PUT | 13 | src\app\admin\settings\app-settings\page.tsx:126; src\app\admin\settings\app-settings\page.tsx:61; src\app\admin\settings\delivery-settings\page.tsx:23 |
| /users/me | GET | 6 | src\contexts\AdminAuthContext.tsx:105; src\contexts\AdminAuthContext.tsx:70; src\contexts\ClientAuthContext.tsx:130 |
| /wallet/admin | PUT | 5 | src\app\admin\dashboard\page.tsx:106; src\app\admin\dashboard\page.tsx:108; src\app\admin\payout-management\page.tsx:146 |
| /attributes | POST,PUT | 3 | src\app\admin\attributes\page.tsx:260; src\app\admin\attributes\page.tsx:65; src\app\admin\products\create-product\page.tsx:288 |
| /auth/logout | POST | 3 | src\contexts\AdminAuthContext.tsx:127; src\contexts\ClientAuthContext.tsx:197; src\lib\api.ts:41 |
| /auth/signin | POST | 3 | src\contexts\AdminAuthContext.tsx:104; src\contexts\ClientAuthContext.tsx:129; src\contexts\ClientAuthContext.tsx:159 |
| /blocked-keywords | POST,PUT | 3 | src\app\admin\blocked-keywords\page.tsx:157; src\app\admin\blocked-keywords\page.tsx:50; src\hooks\useBlockedKeywords.ts:13 |
| /category | POST,PUT | 3 | src\app\admin\products\create-product\page.tsx:496; src\components\adminComponents\CAtegoryComponent.tsx:426; src\components\adminComponents\CAtegoryComponent.tsx:580 |
| /admin/user | POST | 2 | src\app\admin\seller\[id]\page.tsx:526; src\components\adminComponents\UserFormDetailsComponent.tsx:161 |
| /auth/forgot-password | POST | 2 | src\contexts\AdminAuthContext.tsx:138; src\contexts\ClientAuthContext.tsx:216 |
| /auth/reset-password | POST | 2 | src\app\admin\forgot-password\page.tsx:97; src\app\forgot-password\page.tsx:120 |
| /customer/reels | PUT | 2 | src\components\clientComponents\ReelsView\ReelsView.tsx:24; src\components\clientComponents\ReelsView\ReelsView2.tsx:261 |
| /notification/list | PUT | 2 | src\app\admin\notification\app-notification\page.tsx:45; src\app\admin\notification\email-notification\page.tsx:47 |
| /product | PUT | 2 | src\app\admin\product-request\page.tsx:66; src\app\admin\products\page.tsx:77 |
| /users/profile | PATCH | 2 | src\app\admin\profile\page.tsx:224; src\contexts\ClientAuthContext.tsx:160 |
| /admin/sellers | GET | 1 | src\app\admin\products\create-product\page.tsx:447 |
| /auth/signup | POST | 1 | src\contexts\ClientAuthContext.tsx:180 |
| /categories | GET | 1 | src\components\SubcatgoryListingPage\SubcategoryListingPageComponent.tsx:79 |
| /coupon | POST | 1 | src\app\admin\coupon\page.tsx:217 |
| /customer/live | PUT | 1 | src\components\clientComponents\ClientStories\page.tsx:21 |
| /dashboard/top | GET | 1 | src\app\admin\dashboard\page.tsx:72 |
| /dashboard/total | GET | 1 | src\app\admin\dashboard\page.tsx:67 |
| /dashboard/users-graph | PUT | 1 | src\app\admin\dashboard\page.tsx:139 |
| /faq | POST | 1 | src\app\admin\faqs\[id]\page.tsx:216 |
| /faq/module | POST | 1 | src\app\admin\faqs\page.tsx:209 |
| /menu | POST | 1 | src\app\admin\pages\addedit\page.tsx:445 |
| /menu/type | POST | 1 | src\components\adminComponents\MenuComponent.tsx:173 |
| /orders/get-return-orders | PUT | 1 | src\app\admin\return-orders\page.tsx:76 |
| /orders/get-seller-return-percentage | PUT | 1 | src\app\admin\return-orders-percentage\page.tsx:41 |
| /page | POST | 1 | src\app\admin\pages\addedit\page.tsx:436 |
| /search | PUT | 1 | src\components\clientComponents\searchComponent\SearchPage.tsx:144 |
| /search/popular-searches | GET | 1 | src\components\clientComponents\searchComponent\SearchPage.tsx:277 |
| /search/recent-searches | GET | 1 | src\components\clientComponents\searchComponent\SearchPage.tsx:288 |
| /seller/attributes | GET | 1 | src\app\seller\create-product\page.tsx:247 |
| /seller/categories | GET | 1 | src\app\seller\create-product\page.tsx:416 |
| /seller/store-front | POST | 1 | src\app\seller\store-front\page.tsx:542 |
| /wallet/seller | GET | 1 | src\app\seller\my-wallet\page.tsx:76 |

## 7. Major Functional Areas
### 7.1 Public/Buyer Experience
- Home, explore, search, product detail, cart, checkout/order pages
- Profile, address, notifications, FAQ, contact and download pages
- Dynamic pages via slug (/[slug], /page/[slug])

### 7.2 Seller Experience
- Seller onboarding/registration flow
- Seller catalog, product creation, reels, live, wallet, pickup location
- Seller order lifecycle including process/cancel pages

### 7.3 Admin Experience
- Dashboard analytics, users/sellers/operators management
- Product/category/attribute/coupon management
- Order, return, payout and wallet panels
- Notification center, CMS pages, settings modules, blocked keywords

## 8. Custom Hooks and Shared Utilities
Key hooks:
- src/hooks/useInfiniteScroll.ts
- src/hooks/useIntersectionObserver.ts
- src/hooks/useVideoPlayback.ts
- src/hooks/useBlockedKeywords.ts
- src/hooks/useAppSettings.ts

Shared utilities:
- src/lib/common.ts (formatters, validators, AES encrypt/decrypt helpers, transforms)
- src/lib/seo.ts (metadata helper)
- src/lib/firebaseConfig.ts (FCM setup + foreground listener)

## 9. Environment Configuration (Keys Only)
- NEXT_PUBLIC_API_SLUG
- NEXT_PUBLIC_BACKEND_URL
- NEXT_PUBLIC_DECRYPTION_KEY
- NEXT_PUBLIC_ENCRYPTION_KEY
- NEXT_PUBLIC_FIREBASE_API_KEY
- NEXT_PUBLIC_FIREBASE_APP_ID
- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
- NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- NEXT_PUBLIC_FIREBASE_PROJECT_ID
- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
- NEXT_PUBLIC_FIREBASE_VAPID_KEY
- NEXT_PUBLIC_FRONTEND_URL
- NEXT_PUBLIC_RAZORPAY_KEY_ID
- NEXT_PUBLIC_RAZORPAY_KEY_SECRET

## 10. Deployment and Runtime Notes
- next.config.ts redirects host yumdut.com to https://www.yumdut.com/:path*
- next-sitemap generates sitemap at postbuild
- External image domains are whitelisted in next.config.ts
- App depends on backend cookie auth and correct backend CORS/cookie domain setup

## 11. Documentation Scope
This document reflects the current code state in this frontend repository, including discovered routes and backend endpoint usages from source scanning.
