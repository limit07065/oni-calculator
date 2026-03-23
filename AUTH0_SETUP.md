# Auth0 Configuration Guide

## Problem Fixed

The CORS error you were experiencing was caused by two main issues:

1. **Wrong SDK**: The app was using Okta's SDK (`@okta/okta-auth-js`) to connect to Auth0, which caused compatibility issues
2. **Missing Auth0 Configuration**: Auth0 requires specific URLs to be configured beyond just CORS origins

## What Was Changed

### 1. Switched to Native Auth0 SDK

- ✅ Installed `@auth0/auth0-spa-js` and `@auth0/auth0-react`
- ✅ Replaced Okta SDK with Auth0 SDK throughout the app
- ✅ Updated all authentication logic to use Auth0's API
- ✅ Renamed configuration files from `okta*` to `auth0*` for clarity
- ✅ Updated environment variables from `VITE_OKTA_*` to `VITE_AUTH0_*`

### 2. Updated Files

**Frontend:**
- `src/auth/auth0Config.ts` (renamed from oktaConfig.ts)
- `src/context/AuthContext.tsx`
- `src/pages/Callback.tsx`
- `.env.local` and `.env.example`

**Backend:**
- `api/_lib/auth0.ts` (renamed from okta.ts)
- All API endpoints updated to import from `auth0.ts`

## Auth0 Dashboard Configuration Required

You MUST add these settings in your Auth0 Application dashboard:

### Step 1: Go to your Auth0 Application

1. Log in to [Auth0 Dashboard](https://manage.auth0.com/)
2. Go to **Applications** → **Applications**
3. Click on your application (the one with Client ID: `Wx4PL7kkHroFySJozE5zTWyxw5aIwbPB`)

### Step 2: Scroll down to "Application URIs" section

Add the following (replace `5177` with your current port if different):

#### Allowed Callback URLs
```
http://localhost:5177/callback
```

#### Allowed Logout URLs
```
http://localhost:5177
```

#### Allowed Web Origins
```
http://localhost:5177
```

#### Allowed Origins (CORS)
```
http://localhost:5177
```

### Step 3: Advanced Settings (Optional but Recommended)

Scroll to the bottom and click **Advanced Settings** → **Grant Types**

Make sure these are checked:
- ✅ Authorization Code
- ✅ Refresh Token

### Step 4: Save Changes

Click **Save Changes** at the bottom of the page.

## Current Server Configuration

Your dev server is currently running on: **http://localhost:5177/**

The `.env.local` file has been updated to match this port:
```
VITE_AUTH0_DOMAIN="dev-czr51msqparrlh2p.us.auth0.com"
VITE_AUTH0_CLIENT_ID="Wx4PL7kkHroFySJozE5zTWyxw5aIwbPB"
VITE_AUTH0_REDIRECT_URI=http://localhost:5177/callback
```

## Testing the Login

After updating your Auth0 dashboard:

1. **Clear your browser cache** or open an **incognito/private window**
2. Go to **http://localhost:5177/**
3. Click the **Login** button in the top-right
4. You should be redirected to Auth0's login page
5. After logging in, you'll be redirected back to your app

## If You Still Get CORS Errors

Open your browser's Developer Console (F12) and look for the exact error message. It should now say something different. Common issues:

- **"redirect_uri mismatch"**: The callback URL in Auth0 doesn't match your .env.local
- **"Callback URL not allowed"**: You didn't add the callback URL to Auth0 dashboard
- **"Invalid audience"**: This is expected if you haven't set up an Auth0 API yet (we'll handle this later)

## HTTPS Not Required

**No, you don't need HTTPS for localhost development.** Auth0 explicitly supports `http://localhost` for development purposes. The issue was the SDK compatibility and missing configuration, not HTTPS.

## Next Steps

After confirming login works:

1. Test the guest mode functionality
2. Test switching between guest and authenticated mode
3. Implement cloud sync features for authenticated users

## Troubleshooting

If you're still having issues:

1. Check the browser console for specific error messages
2. Verify all 4 URL fields in Auth0 dashboard are filled correctly
3. Make sure you clicked "Save Changes" in Auth0 dashboard
4. Try restarting your dev server after saving Auth0 changes
5. Clear browser cache or use incognito mode
