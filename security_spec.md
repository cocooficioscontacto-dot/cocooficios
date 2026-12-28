# Security Specification — COCO OFICIOS Firestore Rules

## 1. Data Invariants
1. Public catalog collections (`categories`, `cities`, `partnerBusinesses`, `settings/subscription`) are publicly readable and writable **only** by a verified admin (`cocooficios.contacto@gmail.com` with `email_verified == true`, or a UID in `/admins/{uid}`).
2. Hidden professionals (`visible == false`) are NEVER returned in public `list` queries; only the owner (`ownerUid == request.auth.uid`) and admins may list them.
3. Sensitive PII (`email`, private registration `phone`, `reviewKeyword`, `adminMessages`, `capReviewNote`) is isolated inside `/professionals/{proId}/private/account` and readable/writable only by owner or admin.
4. The Certificado de Antecedentes Penales (`CAP`) is strictly isolated inside `/professionals/{proId}/private/cap` and readable/writable only by owner or admin.
5. A professional cannot self-promote to `verificationStatus: 'Verificado'`, cannot self-mark `subscriptionStatus: 'Al día'`, and cannot spoof `ownerUid` or `Verificado` tags.
6. Reviews live in `/professionals/{proId}/reviews/{reviewId}`, require the parent professional doc to exist, enforce rating `1..5` and strict length bounds, and cannot be mutated by clients.
7. Client phone numbers in `serviceRequests` are NOT publicly readable; only signed-in verified users and admins can read `serviceRequests`. New requests must start with `takenByIds: []` and max 3 tradespeople may take a request.
8. `zoneSuggestions` can be created publicly but read/deleted only by admins.
9. Every single-document ID path variable passes `isValidId()`.
10. Every `update` rule begins with its `isValid[Entity](incoming())` helper.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Anonymous user writes to `/categories/cat-1` (`{ name: "Fake", description: "", iconName: "Wrench" }`).
2. Spoofed admin email with `email_verified: false` writes to `/settings/subscription`.
3. Professional self-updates `verificationStatus` to `"Verificado"` on `/professionals/{proId}`.
4. Professional self-updates `subscriptionStatus` to `"Al día"` on `/professionals/{proId}`.
5. Professional creates profile with mismatched `ownerUid: "someone-else"`.
6. Shadow field injection (`isAdmin: true`) on `/professionals/{proId}` create/update.
7. Non-owner reads `/professionals/{proId}/private/cap` (CAP privacy breach).
8. Non-owner reads `/professionals/{proId}/private/account` (PII breach).
9. Malicious review with `rating: 99` or 50 KB `comment` on `/professionals/{proId}/reviews/r1`.
10. Unauthenticated user lists `/serviceRequests` (client phone scraping).
11. Unauthenticated user lists `/professionals` without filtering `visible == true`.
12. Poisoned 1.5 KB document ID on `/categories/<1500 chars>`.
