# ADR-001: Mux as Video Infrastructure for Film Kulture

**Status:** Accepted
**Date:** 2026-03-29
**Deciders:** Engineering, Product

---

## Context

Film Kulture is a premium African short-film and micro-drama streaming platform built for the Nigerian market. The platform must support:

- **Creator uploads**: Nigerian indie filmmakers uploading short films (≤35 min) and micro-drama series episodes (≤22 min each)
- **Adaptive streaming**: Variable network conditions in Nigeria require ABR (Adaptive Bitrate)
- **Access control**: Paid and shared content must be protected — free episodes public, paid episodes require token
- **Mobile-first playback**: The primary client is a React Native (Expo) app
- **Revenue model**: ₦500–₦1,500 per title, 40% creator / 60% platform split via Paystack

### Current State

The schema (`convex/schema.ts`) already stores `muxAssetId` and `muxPlaybackId` on both `content` and `episodes` tables. `convex/content.ts` has `updateVideoInfo` to persist these after upload. However, the following are **not yet implemented**:

1. No Mux upload initiation flow
2. No Mux webhook handler for processing status
3. No video player component
4. No playback access control (signed tokens vs. public)
5. No environment variables for Mux keys

---

## Full Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        FILM KULTURE STACK                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               React Native (Expo) Mobile App             │   │
│  │   Auth: Clerk  │  Data: Convex  │  Video: Mux Player    │   │
│  └────────────────────────┬─────────────────────────────────┘   │
│                           │                                     │
│         ┌─────────────────┼───────────────────┐                 │
│         │                 │                   │                 │
│  ┌──────▼──────┐  ┌───────▼──────┐  ┌────────▼────────┐        │
│  │   Clerk     │  │   Convex     │  │      Mux        │        │
│  │   Auth      │  │   Backend    │  │  Video CDN      │        │
│  │  (JWT/OAuth)│  │ (DB + Logic) │  │  (HLS streams)  │        │
│  └─────────────┘  └──────┬───────┘  └────────┬────────┘        │
│                          │                   │                  │
│                  ┌───────▼───────┐   ┌───────▼────────┐        │
│                  │   Paystack    │   │  Mux Webhooks  │        │
│                  │   Payments    │   │  (upload ready)│        │
│                  │  (₦ NGN)      │   └────────────────┘        │
│                  └───────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Decision

**Use Mux for all video hosting, processing, and delivery.** This was the right choice and is already partially implemented. This ADR documents the complete integration pattern and the gaps that must be closed.

### Why Mux (vs. alternatives)

| Dimension | Mux | Cloudflare Stream | AWS MediaConvert + S3 | Bunny.net |
|-----------|-----|-------------------|-----------------------|-----------|
| **Setup complexity** | Low — SDK + webhook | Low | Very High | Medium |
| **Adaptive bitrate** | ✅ Auto HLS | ✅ Auto HLS | ✅ Manual config | ✅ |
| **Mobile SDK** | ✅ `mux-player-react` | ⚠️ Custom player | ⚠️ Custom player | ⚠️ Custom player |
| **Access control** | ✅ Signed tokens (JWT) | ✅ Signed URLs | ✅ Signed URLs | ✅ Token auth |
| **Upload from device** | ✅ Direct upload URL | ✅ | Via S3 presigned | Via direct upload |
| **Analytics** | ✅ Built-in QoE | ⚠️ Basic | ❌ Custom | ⚠️ Basic |
| **Nigeria CDN latency** | Medium (no African PoP) | Medium | Medium | Medium |
| **Cost at scale** | ~$0.015/min stored | ~$5/1000 min | Variable | ~$0.005/GB |
| **Dev experience** | ✅ Excellent | Good | Complex | Good |

**Verdict**: Mux wins on DX, mobile player support, built-in analytics, and access control simplicity. The lack of an African CDN PoP is a shared limitation across all options — acceptable for MVP.

---

## Integration Architecture: The Four Flows

### Flow 1: Creator Upload

```
Creator Device                    Convex                        Mux
     │                               │                            │
     │ 1. createContent(metadata)    │                            │
     │──────────────────────────────►│                            │
     │                               │                            │
     │◄──────────────────────────────│ returns contentId          │
     │                               │                            │
     │ 2. getMuxUploadUrl(contentId) │                            │
     │──────────────────────────────►│                            │
     │                               │ POST /video/v1/uploads     │
     │                               │───────────────────────────►│
     │                               │◄───────────────────────────│
     │                               │ { upload_id, url }         │
     │◄──────────────────────────────│                            │
     │   returns { uploadUrl }       │                            │
     │                               │                            │
     │ 3. PUT video file to uploadUrl│                            │
     │──────────────────────────────────────────────────────────►│
     │◄──────────────────────────────────────────────────────────│
     │   201 Created                 │                            │
     │                               │                            │
     │               (async)         │                            │
     │                               │◄───────────────────────────│
     │                               │ Webhook: video.asset.ready │
     │                               │ { asset_id, playback_id }  │
     │                               │                            │
     │                               │ updateVideoInfo(contentId) │
     │                               │────────────────┐           │
     │                               │◄───────────────┘           │
```

**Convex action needed** (`convex/mux.ts`):
```typescript
export const getMuxUploadUrl = action({
  args: { contentId: v.id("content"), episodeId: v.optional(v.id("episodes")) },
  handler: async (ctx, args) => {
    const MUX_TOKEN_ID = process.env.MUX_TOKEN_ID;
    const MUX_TOKEN_SECRET = process.env.MUX_TOKEN_SECRET;

    const response = await fetch("https://api.mux.com/video/v1/uploads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${btoa(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`)}`,
      },
      body: JSON.stringify({
        new_asset_settings: {
          playback_policy: ["signed"],  // IMPORTANT: paid content = signed
          passthrough: JSON.stringify({ contentId: args.contentId, episodeId: args.episodeId }),
        },
        cors_origin: "*",
      }),
    });

    const data = await response.json();
    return { uploadUrl: data.data.url, uploadId: data.data.id };
  },
});
```

---

### Flow 2: Mux Webhook → Convex

Mux sends a POST to a Convex HTTP action when video processing completes.

**HTTP Action needed** (`convex/http.ts`):
```typescript
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";

const http = httpRouter();

http.route({
  path: "/mux/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // 1. Verify Mux webhook signature (HMAC-SHA256)
    const muxSignature = request.headers.get("mux-signature");
    const body = await request.text();
    // TODO: verify signature with MUX_WEBHOOK_SECRET

    const event = JSON.parse(body);

    if (event.type === "video.asset.ready") {
      const { id: assetId, playback_ids, passthrough } = event.data;
      const playbackId = playback_ids[0]?.id;
      const { contentId, episodeId } = JSON.parse(passthrough || "{}");

      if (episodeId) {
        await ctx.runMutation(internal.content.updateEpisodeVideoInfo, {
          episodeId, muxAssetId: assetId, muxPlaybackId: playbackId,
        });
      } else if (contentId) {
        await ctx.runMutation(internal.content.updateVideoInfo, {
          contentId, muxAssetId: assetId, muxPlaybackId: playbackId,
        });
      }
    }

    return new Response("ok", { status: 200 });
  }),
});

export default http;
```

---

### Flow 3: Secure Playback (Access Control)

This is **critical for the paid content model**. Two tiers:

| Content Type | Mux Policy | How We Enforce |
|---|---|---|
| Free episodes (1–5) | `public` | Playback URL usable directly |
| Paid films / episodes 6+ | `signed` | Convex generates short-lived JWT token |

**Playback token flow:**
```
Mobile App                      Convex                        Mux
    │                               │                           │
    │ 1. hasAccess check            │                           │
    │──────────────────────────────►│                           │
    │◄──────────────────────────────│ isPurchased = true        │
    │                               │                           │
    │ 2. getPlaybackToken(contentId)│                           │
    │──────────────────────────────►│                           │
    │                               │ Signs JWT with            │
    │                               │ MUX_SIGNING_KEY           │
    │                               │ exp: now + 1 hour         │
    │◄──────────────────────────────│                           │
    │  { token }                    │                           │
    │                               │                           │
    │ 3. Play: https://stream.mux.com/{playbackId}?token={jwt} │
    │──────────────────────────────────────────────────────────►│
```

**Convex action needed:**
```typescript
export const getPlaybackToken = action({
  args: {
    contentId: v.id("content"),
    episodeId: v.optional(v.id("episodes")),
  },
  handler: async (ctx, args) => {
    // 1. Verify user has purchased access
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // 2. Check payment record
    const hasPurchased = await ctx.runQuery(
      internal.payments.hasUserPurchased,
      { contentId: args.contentId }
    );

    if (!hasPurchased) throw new Error("Purchase required");

    // 3. Get the playback ID
    const content = await ctx.runQuery(api.content.getById, { contentId: args.contentId });
    const playbackId = args.episodeId
      ? content?.episodes?.find(e => e._id === args.episodeId)?.muxPlaybackId
      : content?.muxPlaybackId;

    if (!playbackId) throw new Error("Video not ready");

    // 4. Sign JWT with Mux signing key (RS256)
    // NOTE: Use a proper JWT library or Mux SDK
    const token = await signMuxToken({
      playbackId,
      signingKeyId: process.env.MUX_SIGNING_KEY_ID!,
      signingKeySecret: process.env.MUX_SIGNING_PRIVATE_KEY!,
      expiresIn: 3600, // 1 hour
    });

    return { token, playbackId };
  },
});
```

---

### Flow 4: React Native Playback

**Player recommendation**: Use `mux-player-react-native` (official Mux SDK) or `expo-av` with HLS.

```typescript
// src/components/VideoPlayer.tsx (to be created)
import { Video } from 'expo-av';  // or MuxPlayer from '@mux/mux-player-react-native'

const MUX_STREAM_BASE = 'https://stream.mux.com';

interface VideoPlayerProps {
  playbackId: string;
  playbackToken?: string;  // undefined for free episodes
  onProgress: (progress: number) => void;
  onComplete: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  playbackId,
  playbackToken,
  onProgress,
  onComplete,
}) => {
  const src = playbackToken
    ? `${MUX_STREAM_BASE}/${playbackId}.m3u8?token=${playbackToken}`
    : `${MUX_STREAM_BASE}/${playbackId}.m3u8`;

  return (
    <Video
      source={{ uri: src }}
      shouldPlay
      resizeMode="contain"
      onPlaybackStatusUpdate={(status) => {
        if (status.isLoaded) {
          const progress = status.positionMillis / (status.durationMillis ?? 1);
          onProgress(progress);
          if (status.didJustFinish) onComplete();
        }
      }}
      style={{ flex: 1 }}
    />
  );
};
```

---

## Environment Variables Required

Add these to your Convex deployment environment:

```bash
# Mux API credentials (server-side only, never exposed to client)
MUX_TOKEN_ID=...           # Mux API token ID
MUX_TOKEN_SECRET=...       # Mux API token secret

# Mux signed playback (for paid content protection)
MUX_SIGNING_KEY_ID=...     # Mux signing key ID
MUX_SIGNING_PRIVATE_KEY=... # RSA private key (RS256) from Mux dashboard

# Mux webhook verification
MUX_WEBHOOK_SECRET=...     # From Mux dashboard → Webhooks
```

Mobile app env (`.env.local`):
```bash
# No Mux keys go here — all handled server-side through Convex
EXPO_PUBLIC_CONVEX_URL=https://...convex.cloud
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
```

---

## Schema — Current vs. What's Needed

### Already correct ✅
```typescript
// convex/schema.ts — content table
muxAssetId: v.optional(v.string()),
muxPlaybackId: v.optional(v.string()),

// episodes table
muxAssetId: v.optional(v.string()),
muxPlaybackId: v.optional(v.string()),
```

### Schema additions needed
```typescript
// Add to content and episodes tables:
muxUploadId: v.optional(v.string()),        // Track upload in progress
muxStatus: v.optional(v.union(             // Upload/processing state
  v.literal("uploading"),
  v.literal("processing"),
  v.literal("ready"),
  v.literal("errored"),
)),
duration: v.optional(v.number()),           // Auto-populated from Mux webhook
```

---

## Implementation Checklist

### Phase 1 — Core Playback (MVP)
- [ ] Add `muxUploadId` and `muxStatus` fields to schema
- [ ] Create `convex/mux.ts` with `getMuxUploadUrl` action
- [ ] Create `convex/http.ts` with Mux webhook handler
- [ ] Create `src/components/VideoPlayer.tsx` using `expo-av`
- [ ] Add `getPlaybackToken` Convex action
- [ ] Wire up `ContentDetailScreen` to call `getPlaybackToken` before playback
- [ ] Set Mux environment variables in Convex dashboard

### Phase 2 — Security
- [ ] Implement Mux webhook signature verification (HMAC-SHA256)
- [ ] Set `playback_policy: ["signed"]` for all paid content uploads
- [ ] Implement JWT signing for playback tokens
- [ ] Add token expiry enforcement (1-hour tokens)

### Phase 3 — Creator Upload UX
- [ ] Build creator upload screen with progress indicator
- [ ] Handle upload resumption (Mux supports resumable uploads)
- [ ] Show processing status ("Your video is being processed...")
- [ ] Auto-update UI when Mux webhook fires (Convex real-time)

### Phase 4 — Analytics
- [ ] Connect Mux Data (built-in QoE analytics) for creator dashboard
- [ ] Sync watch progress to Convex `views` table on pause/close

---

## Consequences

### What becomes easier
- **Creator onboarding**: Direct-to-Mux uploads mean no server bandwidth costs
- **Playback quality**: Automatic ABR handles Nigeria's variable connectivity
- **Analytics**: Mux Data provides buffering ratios, startup times, error rates out of the box
- **Scale**: No video infrastructure to manage as content library grows

### What becomes harder
- **Offline mode**: HLS streams require connectivity (no download-to-device via Mux)
- **Cost visibility**: Mux bills per stored minute + delivery GB; need monitoring
- **African CDN**: No Mux PoP in West Africa yet — latency from US/EU edge

### What we'll need to revisit
- **Offline downloads**: Consider Mux's "download" asset feature if offline viewing is required post-MVP
- **CDN**: Evaluate adding Cloudflare in front of Mux streams for Nigerian latency once at scale
- **Thumbnail generation**: Mux can auto-generate animated thumbnails from video — use instead of manual poster uploads

---

## Action Items

1. [ ] **Create `convex/mux.ts`** — `getMuxUploadUrl`, `getPlaybackToken` actions
2. [ ] **Create `convex/http.ts`** — Mux webhook HTTP router
3. [ ] **Add env vars** to Convex dashboard (Mux token, signing key, webhook secret)
4. [ ] **Install player**: `npx expo install expo-av` (already listed in package.json, verify version)
5. [ ] **Create `VideoPlayer` component** (`src/components/VideoPlayer.tsx`)
6. [ ] **Wire up `ContentDetailScreen`**: replace mock `console.log('Navigate to player')` calls with actual playback
7. [ ] **Update `convex/schema.ts`**: add `muxUploadId`, `muxStatus` fields
8. [ ] **Configure Mux webhook** in Mux dashboard → point to `https://<your-convex-url>/mux/webhook`
