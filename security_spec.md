# NAYANAM Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Default Deny**: No path outside `/articles`, `/breaking`, `/photos`, `/ads`, `/enquiries`, `/settings`, and `/admins` allows reads or writes.
2. **Verified Admin Gate**: Every editorial write (articles, breaking ticker, photos, ads, settings) and every read/delete of advertising enquiries requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the runtime bootstrap admin email (`iamfadhilft@gmail.com`) or an existing `/admins/{uid}` document.
3. **Draft & Inactive Isolation**: Non-admin visitors can only `get` or `list` articles where `status == 'published'` and ads where `active == true`. Draft articles and paused ads are strictly admin-only.
4. **PII Isolation on Enquiries**: Anyone may submit an advertising enquiry (`create`) on `/enquiries/{enquiryId}` with strictly validated fields and a server timestamp (`createdAt == request.time`), but `get`, `list`, and `delete` are strictly restricted to verified admins. Updates are always forbidden.
5. **Immutable Ownership & Timestamps**: On `create`, `ownerId` must equal `request.auth.uid` and `createdAt == request.time`. On `update`, `ownerId` and `createdAt` must equal `existing()` values and `updatedAt == request.time`.
6. **Strict Schema & No Shadow Fields**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)` inside a reusable `isValid[Entity]` helper called on both `create` and `update`.
7. **Volumetric & ID Poisoning Guards**: Document IDs match `^[a-zA-Z0-9_-]{1,128}$` on single-document operations (`get`, `create`, `update`, `delete`). Every string and array field enforces explicit `.size()` bounds matching `firebase-blueprint.json` (including `750000` char cap on compressed image data URLs).
8. **Total Array Guarding**: Article body arrays are bounded (`size() <= 100`) and verify the first element is a `string` when non-empty.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Article Create**: Anonymous caller creates `/articles/art-evil` -> `PERMISSION_DENIED`.
2. **Email Spoofing Admin Bypass**: Token has `email: 'iamfadhilft@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Draft Article Exfiltration (`get`)**: Public user requests `/articles/draft-1` where `status == 'draft'` -> `PERMISSION_DENIED`.
4. **Unscoped Article List Scraping**: Public user queries `/articles` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Create**: Admin creates article with extra ghost field `isVerified: true` -> `PERMISSION_DENIED`.
6. **Shadow Update on Article**: Admin updates article with extra ghost field `promotedBySystem: true` -> `PERMISSION_DENIED`.
7. **Owner UID Spoofing**: Admin creates article with `ownerId: 'other-user-uid'` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Admin updates article changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Caller creates enquiry or article with client-chosen `createdAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Caller writes to `/articles/` with a 200-char ID or invalid characters (`../bad`) -> `PERMISSION_DENIED`.
11. **Enquiry PII Read Leak**: Signed-in non-admin user attempts `get` or `list` on `/enquiries` -> `PERMISSION_DENIED`.
12. **Value Poisoning on Ad / Article**: Admin writes `coverImage` > `750000` chars or invalid `placement: 'popup'` on enquiry -> `PERMISSION_DENIED`.

## 3. Master Source of Truth & Relationships
- `/admins/{uid}`: Trusted server-provisioned admin allowlist (self `get` only; no client writes).
- `/articles/{articleId}`: Editorial articles (`published` public read; `draft` admin-only).
- `/breaking/{breakingId}`: Public ticker flashes (admin write).
- `/photos/{photoId}`: Public photo gallery and albums (admin write).
- `/ads/{adId}`: Sponsorship placements (`active == true` public read; admin write).
- `/enquiries/{enquiryId}`: Private sponsor enquiries (public validated create; admin-only read/delete).
- `/settings/site`: Newspaper masthead configuration (public `get`; admin write).
