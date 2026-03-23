# Testing Guide - Okta/Auth0 Login

## Current Status
✅ Development server is running on: **http://localhost:5173/**
✅ Auth0 credentials configured
✅ Login button added to navbar
✅ User menu with profile dropdown
✅ All TypeScript errors fixed
✅ Build succeeds

## How to Test Login

### 1. Open the App
Navigate to: **http://localhost:5173/**

### 2. Test Guest Mode (Default)
- The app starts in Guest Mode by default
- You should see a "Login" button in the top-right navbar
- You can use all features (Notes, Files, Settings) without logging in
- All data is stored locally in IndexedDB

### 3. Test Login Flow
1. Click the **"Login"** button in the navbar
2. You'll be redirected to Auth0 login page
3. Log in with your Auth0 credentials (or sign up)
4. After successful login, you'll be redirected back to: `http://localhost:5173/callback`
5. The callback page will process the login and redirect you to home

### 4. After Login
Once logged in, you should see:
- Your profile picture or initials in a circle (top-right)
- Your name next to the profile picture
- Click on your profile to see the dropdown menu with:
  - Your email
  - Settings link
  - Sync status (currently shows "Synced")
  - Logout button

### 5. Test Logout
1. Click on your profile menu
2. Click "Logout"
3. You'll be logged out and return to Guest Mode
4. The "Login" button will appear again

## Important Notes

### Auth0 Configuration Needed
For login to work, you need to configure Auth0:

1. Go to your Auth0 Dashboard
2. Navigate to Applications → Your App
3. Add **Allowed Callback URLs**:
   ```
   http://localhost:5173/callback
   ```
4. Add **Allowed Logout URLs**:
   ```
   http://localhost:5173
   ```
5. Add **Allowed Web Origins**:
   ```
   http://localhost:5173
   ```
6. Save changes

### Current Limitations (Backend Not Running)
⚠️ **The backend API is not deployed yet**, so:
- Login/logout will work
- User profile will display
- **BUT** cloud sync will not work (no database to sync to)
- Data will still be stored locally in IndexedDB

To enable full cloud sync, you'll need to:
1. Deploy the backend to Vercel
2. Set up a PostgreSQL database
3. Configure backend environment variables

### What's Working Now
✅ Auth0 authentication
✅ Login/logout flow
✅ User profile display
✅ Guest mode
✅ Local data storage (IndexedDB)
✅ All existing features (Notes, Files, Settings)

### What's Not Working Yet
❌ Cloud sync (requires backend deployment)
❌ Multi-device sync
❌ Guest data migration (requires backend)
❌ Real-time updates across devices

## Troubleshooting

### Login button doesn't work
- Check browser console for errors
- Verify `.env.local` has correct Auth0 credentials
- Make sure Auth0 callback URLs are configured

### Redirect loop after login
- Check that callback URL matches in both `.env.local` and Auth0 dashboard
- Try clearing browser cache/cookies

### Profile doesn't show after login
- Check browser console for errors
- Verify the auth token is being received
- Check that the issuer URL is correct for Auth0

## Browser Console Debugging

Open browser DevTools (F12) and check:
1. **Console** - Look for auth-related errors
2. **Network** tab - Check Auth0 API calls
3. **Application** tab → **Local Storage** - Check for `oni-guest-mode-preference`
4. **Application** tab → **IndexedDB** - Check `OniDatabase` for local data

## Next Steps

Once login is working:
1. Test creating notes while logged in
2. Verify data is stored locally
3. Deploy backend to enable cloud sync
4. Test multi-device sync

---

**Development Server**: http://localhost:5173/
**Callback URL**: http://localhost:5173/callback
**Auth Provider**: Auth0
