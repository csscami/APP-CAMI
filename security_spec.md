# Security Specification — Cami Sync (Firestore)

## 1. Data Invariants
1. Every document in `/users/{userId}` belongs strictly to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. Every document in `/users/{userId}/sections/{sectionId}` requires an existing parent `/users/{userId}` document (`Master Gate`), `ownerId == request.auth.uid`, and `sectionKey == sectionId` within the fixed 14-section allowlist.
3. No unverified or anonymous user can read, list, create, update, or delete any user or section document.
4. `ownerId`, `sectionKey`, and `createdAt` are immutable after document creation.
5. All `createdAt` and `updatedAt` timestamps must match `request.time` (server timestamps).
6. All document IDs (`userId`, `sectionId`) must match `^[a-zA-Z0-9_\\-]+$` and stay `<= 128` characters.
7. Updates use strict `affectedKeys().hasOnly(...)` allowlists, blocking shadow/ghost fields.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/{uid}/sections/habits` -> `PERMISSION_DENIED`.
2. Cross-user read (`auth.uid = userB` reading `/users/userA/sections/tasks`) -> `PERMISSION_DENIED`.
3. Unverified email (`email_verified = false`) attempting create -> `PERMISSION_DENIED`.
4. Identity spoofing (`auth.uid = userA`, payload `ownerId = userB`) -> `PERMISSION_DENIED`.
5. Shadow field injection (`isAdmin: true` in create or update payload) -> `PERMISSION_DENIED`.
6. Invalid `sectionKey` (`sectionKey = "admin_secrets"`) -> `PERMISSION_DENIED`.
7. Mismatched `sectionKey` vs document ID (`sectionId = "habits"`, `sectionKey = "tasks"`) -> `PERMISSION_DENIED`.
8. Oversized or invalid path ID (`sectionId = "a".repeat(200)` or `"../etc"`) -> `PERMISSION_DENIED`.
9. Client-forged timestamp (`createdAt` or `updatedAt != request.time`) -> `PERMISSION_DENIED`.
10. Immutable field mutation on update (attempting to change `ownerId` or `createdAt`) -> `PERMISSION_DENIED`.
11. Orphaned section write when `/users/{uid}` parent doc does not exist -> `PERMISSION_DENIED`.
12. Blanket list query across another user's `/users/{otherUid}/sections` -> `PERMISSION_DENIED`.
