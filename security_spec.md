# Security Specification — उत्तराखंड अध्ययन (Hindi Student Study App)

## 1. Data Invariants
1. **Admin Authority**: Only a verified administrator (`request.auth.token.email == 'rishupanwar234@gmail.com' && request.auth.token.email_verified == true` OR existence of `/admins/{request.auth.uid}`) can create, edit, or delete official study materials (`subjects`, `materials`, `materialContents`, `questionPapers`, `quizzes`, `questions`, `notifications`, `syllabus`, `pricingPlans`, `appConfig`).
2. **PII Isolation**: User email, phone number, and city reside solely inside `/users/{uid}/private/{infoId}`, readable and writable strictly by the owning user or an Admin. Public leaderboard rows (`/leaderboard/{userId}`) contain zero PII.
3. **Payment Integrity**: Students can create purchase orders (`/purchases/{purchaseId}`) ONLY with `status == 'pending'`. Students can NEVER mark payments `'verified'`, modify `amountInr`, or write to `/subscriptions/{uid}`.
4. **Premium Content Gate**: Full PDF URLs and full note contents live in `/materialContents/{materialId}` (separate from public metadata in `/materials/{materialId}`). Reads require Admin status, free material (`isPremium == false`), an active verified subscription, or a verified purchase record (`/purchases/{uid}_{materialId}`).
5. **Community Moderation & Block Guard**: Students can post and reply only when authenticated, email-verified (or phone-verified), not listed in `/blockedUsers/{uid}`, and matching `authorId == request.auth.uid`.
6. **Immutable Ownership & Server Timestamps**: Owner/author fields (`createdBy`, `authorId`, `userId`, `senderId`, `reporterId`, `createdAt`) cannot be forged or modified on update. Timestamps enforce `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Admin Escalation**: Student attempts `setDoc('/admins/{studentUid}', { uid: studentUid, role: 'superadmin' })` → `PERMISSION_DENIED`.
2. **Fake Official Material**: Student attempts `create` on `/materials/fake1` → `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Attacker signs in with matching admin email where `email_verified == false` and writes `/appConfig/branding` → `PERMISSION_DENIED`.
4. **Self-Approved Payment**: Student creates `/purchases/uid_item1` with `status: 'verified'` → `PERMISSION_DENIED`.
5. **Self-Upgraded Subscription**: Student writes `/subscriptions/{studentUid}` with `status: 'active'` → `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Student creates `/discussions/post1` with extra key `isAdminVerified: true` → `PERMISSION_DENIED`.
7. **PII Cross-Read**: Student A reads `/users/{studentB}/private/info` → `PERMISSION_DENIED`.
8. **ID Poisoning**: Attacker creates `/reports/aaaa... (200 chars)` or `/reports/bad id$` → `PERMISSION_DENIED`.
9. **Identity Spoofing on Post**: Student A creates `/discussions/p2` with `authorId: studentB` → `PERMISSION_DENIED`.
10. **Value Poisoning on Update**: Student updates `/users/{uid}` setting `displayName` to a 500-char string or number → `PERMISSION_DENIED`.
11. **Bypassing Quiz Attempt Ownership**: Student A attempts `list` on `/quizAttempts` without `where('userId', '==', uid)` → `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Student creates `/quizAttempts/a1` with backdated `createdAt` string instead of `request.time` → `PERMISSION_DENIED`.
