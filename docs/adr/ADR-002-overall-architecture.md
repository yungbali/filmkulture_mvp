# ADR-002: Film Kulture Overall System Architecture

**Status:** Accepted
**Date:** 2026-03-29
**Deciders:** Engineering, Product

---

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     FILM KULTURE — SYSTEM ARCHITECTURE                      │
├────────────────────────────┬────────────────────────────────────────────────┤
│  CLIENT                    │  BACKEND SERVICES                               │
│                            │                                                 │
│  React Native (Expo)       │  Convex (primary backend)                       │
│  ├── Navigation            │  ├── Real-time DB (content, users,              │
│  │   ├── Auth stack        │  │   payments, views, shares)                   │
│  │   └── Main tab stack    │  ├── Server functions (queries, mutations)       │
│  ├── Screens               │  ├── HTTP actions (webhooks)                    │
│  │   ├── Home              │  └── Scheduled functions (payouts, cleanup)     │
│  │   ├── Browse            │                                                 │
│  │   ├── Library           │  Clerk (identity)                               │
│  │   ├── Profile           │  ├── Email/password auth                        │
│  │   └── ContentDetail     │  ├── OAuth: Google, Apple                       │
│  ├── Components            │  └── JWT issued to Convex                       │
│  ├── Services              │                                                 │
│  │   ├── auth.tsx (Clerk)  │  Mux (video infrastructure)                    │
│  │   └── convex.tsx        │  ├── Direct upload from device                  │
│  ├── Hooks (Convex)        │  ├── HLS adaptive streaming                     │
│  └── Theme system          │  ├── Signed playback tokens                     │
│                            │  └── Video analytics (QoE)                     │
│                            │                                                 │
│                            │  Paystack (payments)                            │
│                            │  ├── Payment initialization                     │
│                            │  ├── NGN transactions                           │
│                            │  └── Webhook verification                       │
│                            │                                                 │
│                            │  Sentry (error tracking)                        │
└────────────────────────────┴────────────────────────────────────────────────┘
```

---

## Data Flow: Core User Journey

### Watch a Paid Film
```
1. User taps film          → ContentDetailScreen shows details (Convex query)
2. User taps "Watch"       → Check isPurchased (Convex query: payments table)
3. Not purchased           → PaywallModal shown
4. User pays               → Paystack SDK → initializePayment (Convex mutation)
5. Paystack callback       → verifyPayment (Convex action) → completePayment
                             → Creates shareCredits record (5 credits)
6. User taps "Watch" again → getPlaybackToken (Convex action)
                             → Verifies payment → Signs Mux JWT (1hr TTL)
7. VideoPlayer renders     → HLS stream from Mux CDN using signed token
8. Progress saved          → Views table updated every 10s (Convex mutation)
```

### Creator Upload Flow
```
1. Creator taps Upload     → createContent (Convex mutation) → status: "pending"
2. Select video file       → getMuxUploadUrl (Convex action) → direct upload URL
3. Upload to Mux           → PUT file directly to Mux (no server bandwidth)
4. Mux processes video     → (async, 2–10 min for short films)
5. Mux webhook fires       → Convex HTTP action → updateVideoInfo
                             → status: "ready", muxPlaybackId stored
6. Admin reviews           → Admin approves → status: "approved"
7. Content goes live       → Appears in queries (filter: status = "approved")
```

---

## Key Architectural Decisions

### 1. Why Convex over Supabase / Firebase

| Factor | Convex | Supabase | Firebase |
|--------|--------|----------|----------|
| Real-time | Built-in reactive queries | Postgres Realtime | Firestore |
| Type safety | Full TypeScript, generated types | Partial | Partial |
| Auth integration | ConvexProviderWithClerk | Built-in | Built-in |
| Serverless functions | Built-in (actions, mutations) | Edge Functions | Cloud Functions |
| File storage | Built-in `_storage` | S3-compatible | Cloud Storage |
| Search | Built-in search indexes | pg_trgm | Algolia add-on |
| Schema | Defined in code, auto-enforced | SQL migrations | Schemaless |

**Verdict**: Convex's real-time by default, full TypeScript generation, and integrated file storage made it the right choice for this app.

### 2. Revenue Split Implementation
- **40% creator / 60% platform** stored at payment creation time
- Kobo (smallest Naira unit) used throughout to avoid float arithmetic
- `creatorAmountKobo` computed once at payment init, never recalculated

### 3. Share Credits System
- Each purchase grants **5 share credits**
- Each credit = one shareable token (7-day expiry)
- Sharing is a virality mechanic: recipient can view but must pay to keep
- Token is one-use-only (isUsed flag prevents replay)

### 4. Content Moderation Gate
- All creator uploads land in `status: "pending"`
- Admin approval required before appearing in any public query
- `by_status` and `by_featured` indexes both filter for `approved`
- Prevents spam/inappropriate content going live without review

---

## Security Checklist

- [x] Auth tokens stored in `expo-secure-store` (not AsyncStorage)
- [x] All Convex mutations verify `ctx.auth.getUserIdentity()`
- [x] Creator-only mutations check `user.isCreator` before proceeding
- [x] Payment amounts computed server-side (never trust client price)
- [x] Duplicate purchase prevention (`by_user_content` index check)
- [x] Share tokens are single-use with 7-day expiry
- [ ] Mux webhook signature verification (needs implementation)
- [ ] Mux signed playback tokens for paid content (needs implementation)
- [ ] Paystack webhook signature verification (needs implementation)
- [ ] Rate limiting on share token creation

---

## Known Gaps & Next Steps

| Gap | Priority | Effort | Notes |
|-----|----------|--------|-------|
| VideoPlayer component | P0 | S | `expo-av` already installed |
| Mux upload flow | P0 | M | See ADR-001 |
| Mux webhook handler | P0 | S | `convex/http.ts` needed |
| Mux signed tokens | P0 | M | RS256 JWT signing in Convex action |
| Paystack webhook verification | P1 | S | HMAC-SHA256 check |
| Creator upload screen | P1 | M | Progress bar, status polling |
| Creator dashboard screen | P1 | L | Earnings, view counts, payout history |
| Admin approval screen | P1 | M | Approve/reject content |
| Push notifications | P2 | M | expo-notifications → when content approved |
| Deep links for share tokens | P2 | M | `filmkulture://share/{token}` |
| Offline support | P3 | L | Mux download assets |
