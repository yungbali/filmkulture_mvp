# Film Kulture - Setup Guide

## Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or Expo Go app on device)

## Quick Start

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Set Up Convex Backend

1. Create a Convex account at [convex.dev](https://www.convex.dev)

2. Initialize Convex:
```bash
npx convex dev
```

3. Follow the prompts to:
   - Log in to your Convex account
   - Create a new project (name it "film-kulture")
   - The CLI will create the `.env.local` file with your project URL

### 3. Set Up Clerk Authentication

1. Create a Clerk account at [clerk.com](https://clerk.com)

2. Create a new application:
   - Name: "Film Kulture"
   - Enable: Email, Google, Apple sign-in

3. Get your keys from Clerk Dashboard:
   - **Publishable Key**: `pk_test_...` or `pk_live_...`
   - **Issuer URL**: Found in JWT Templates → Convex

4. Create your `.env` file:
```bash
# Create .env file in the mobile folder
cat > .env << EOF
EXPO_PUBLIC_CONVEX_URL=your-convex-url-here
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
EOF
```

5. Configure Convex to accept Clerk tokens:
   - Go to Convex Dashboard → Settings → Environment Variables
   - Add: `CLERK_ISSUER_URL` = `https://your-clerk-app.clerk.accounts.dev`

6. In Clerk Dashboard, create a JWT Template:
   - Name: "convex"
   - Issuer: Your Clerk issuer URL
   - Add to Convex: Go to Convex Dashboard → Settings → Authentication
   - Add your Clerk issuer URL

### 4. Set Up Paystack (For Payments)

1. Create a Paystack account at [paystack.com](https://paystack.com)
2. Get your secret key from the dashboard
3. Add to Convex environment variables:
```bash
npx convex env set PAYSTACK_SECRET_KEY sk_test_xxx
```

### 5. Run the App

```bash
# Start Convex backend (in one terminal)
npx convex dev

# Start Expo (in another terminal)
npx expo start
```

Then:
- Press `w` for web
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app

## Project Structure

```
mobile/
├── convex/                 # Convex backend
│   ├── schema.ts          # Database schema
│   ├── content.ts         # Content queries/mutations
│   ├── users.ts           # User management
│   ├── payments.ts        # Payment handling
│   ├── shares.ts          # Share credit system
│   ├── views.ts           # View tracking
│   └── admin.ts           # Admin functions
├── src/
│   ├── components/        # UI components
│   ├── hooks/             # Custom React hooks
│   ├── navigation/        # Navigation setup
│   ├── screens/           # App screens
│   ├── services/          # External services
│   └── theme/             # Design system
└── App.tsx                # Entry point
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `EXPO_PUBLIC_CONVEX_URL` | Convex deployment URL | Yes |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk frontend key | Yes (for auth) |
| `CLERK_ISSUER_URL` | Clerk JWT issuer (in Convex) | Yes (for auth) |
| `PAYSTACK_SECRET_KEY` | Paystack API key (in Convex) | For payments |

### Demo Mode

If `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` is not set, the app runs in **demo mode**:
- Auth screens are shown but non-functional
- You can browse the UI without signing in
- Useful for development and testing UI

## Key Features

### For Viewers
- Browse featured films and micro-dramas
- Pay-per-view with Paystack
- Share credits (5 free shares per purchase)
- Watch history and progress tracking

### For Creators
- Upload films and series
- Set pricing (₦500 - ₦1,500)
- Track earnings (40% revenue share)
- View analytics

### Share System
- Each purchase unlocks 5 shareable views
- One-time use tokenized links
- 7-day expiration
- WhatsApp/Telegram sharing

## Development Notes

### Convex Queries

```typescript
import { useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';

// Fetch featured content
const featured = useQuery(api.content.getFeatured, { limit: 5 });
```

### Convex Mutations

```typescript
import { useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

// Create share token
const createToken = useMutation(api.shares.createShareToken);
const result = await createToken({ contentId });
```

## Troubleshooting

### Convex not connecting
- Make sure `npx convex dev` is running
- Check the EXPO_PUBLIC_CONVEX_URL is correct

### Fonts not loading
- Ensure expo-font is installed
- Check internet connection for Google Fonts

### Payment errors
- Verify Paystack secret key is set in Convex
- Check Paystack dashboard for webhook logs

## Next Steps

1. Set up Mux for video hosting
2. Configure push notifications
3. Add analytics tracking
4. Set up production deployment
