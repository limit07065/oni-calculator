# Oni - Product Requirements Document

> **Important**: All new feature development should consider technical requirements and non-functional requirements. Prompt user if there is a conflict with existing requirements.

## Technical Requirements

- **Deployment**: Vercel serverless architecture
- **Frontend**: React 19 with TypeScript (strict mode)
- **Database**: 
  - Frontend: IndexedDB via Dexie.js
  - Backend: PostgreSQL (Vercel Postgres or Neon)
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand with persistence
- **Responsive Design**: Mobile-first approach
- **Build Tool**: Vite 8
- **Code Quality**: ESLint, TypeScript strict mode

## Non-Functional Requirements

- **Performance**: 
  - Initial load < 3 seconds
  - Database queries < 100ms
  - API response time < 500ms
- **Offline Support**: Guest mode fully functional offline
- **Data Privacy**: Guest data never leaves device
- **Security**: 
  - JWT tokens (Auth0)
  - HTTPS only in production
  - CSRF protection on API endpoints
  - Rate limiting on backend
- **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Accessibility**: WCAG 2.1 Level AA compliance

## Current Features (v0.1.0)

### Guest Mode (Default)
- ✅ User can use the app without login (guest mode)
- ✅ All data stored locally in IndexedDB
- ✅ Data persists across browser sessions
- ✅ No server communication required

### Authentication
- ✅ Auth0 integration
- ✅ Login/logout functionality
- ✅ User profile display
- ✅ Guest mode support

### Settings & Preferences
- ✅ Theme selection (light/dark/system)
- ✅ User preferences (username, email)
- ✅ Notification preferences
- ✅ Preferences stored in localStorage

### UI/UX
- ✅ Responsive design
- ✅ Dark mode support
- ✅ Loading states
- ✅ Error handling
- ✅ Navigation with React Router
- ✅ User menu with profile dropdown

### Food Calculator (Oxygen Not Included)
- ✅ Plant calorie calculator
- ✅ Support for 6 main food plants (Mealwood, Bristle Blossom, Dusk Cap, Sleet Wheat, Nosh Sprout, Waterweed)
- ✅ Separate input for domesticated vs wild growth plants
- ✅ Real-time calorie production calculation
- ✅ Duplicant support calculation (1000 kcal/cycle per Duplicant)
- ✅ Plant growth cycle data from ONI wiki
- ✅ Responsive grid layout for plant inputs
- ✅ CSV data storage for plant information

## Planned Features (v0.2.0) - Authentication & Cloud Sync

### Authentication
- ✅ Auth0 authentication integration
- 🔲 OAuth providers support (Google, GitHub, etc.)
- 🔲 Email/password authentication
- ✅ Guest mode continues to work (no forced login)
- ✅ JWT token management
- 🔲 Automatic token refresh
- ✅ Secure logout

### User Modes
- 🔲 **Guest Mode**: Local storage only, no cloud sync
- 🔲 **Authenticated Mode**: Cloud storage with cross-device sync
- 🔲 Seamless switching between modes
- 🔲 Clear visual indicators of current mode

### Cloud Sync
- 🔲 Real-time sync across devices (Pusher or polling)
- 🔲 Push local changes to cloud
- 🔲 Pull cloud changes to local
- 🔲 Conflict resolution strategy
- 🔲 Sync queue for offline changes
- 🔲 Sync status indicator

### Guest Data Migration
- 🔲 Prompt on first login as guest
- 🔲 Options:
  - Merge guest data with cloud data
  - Keep local only (don't sync)
  - Discard local data
- 🔲 Preview of data to be migrated
- 🔲 Migration progress indicator
- 🔲 Rollback option if migration fails

### Backend API (Vercel Serverless)
- ✅ RESTful API endpoints
- ✅ Notes CRUD operations
- ✅ Files CRUD operations
- ✅ Sync endpoints (push/pull)
- ✅ Auth0 JWT verification
- ✅ PostgreSQL database
- ✅ Prisma ORM

### UI Enhancements
- ✅ Login/signup page
- ✅ User profile menu in navbar
- 🔲 Guest migration dialog
- 🔲 Sync status indicator
- 🔲 Account management page
- 🔲 Data export functionality

## User Stories

### US-001: Guest User Experience
**As a** new user  
**I want to** use the app immediately without creating an account  
**So that** I can evaluate the app before committing

**Acceptance Criteria:**
- App loads in guest mode by default
- All features work without login
- Data persists across sessions
- No data leaves the device

### US-002: User Login
**As a** guest user  
**I want to** log in with my email or OAuth provider  
**So that** I can access my data from multiple devices

**Acceptance Criteria:**
- Login button visible in navbar
- Support email/password and OAuth (Google, GitHub)
- Successful login redirects to home
- User info displayed in navbar

### US-003: Guest Data Migration
**As a** guest user logging in for the first time  
**I want to** decide what to do with my local data  
**So that** I don't lose my work

**Acceptance Criteria:**
- Dialog shows on first login
- Options: merge, keep local, or discard
- Preview of data to be migrated
- Migration completes successfully

### US-004: Cross-Device Sync
**As an** authenticated user  
**I want** my data to sync across all my devices  
**So that** I can work seamlessly from anywhere

**Acceptance Criteria:**
- Changes sync within 5 seconds
- Sync works on multiple devices simultaneously
- Conflict resolution handles simultaneous edits
- Offline changes sync when back online

### US-005: Offline Mode
**As an** authenticated user  
**I want to** work offline and sync later  
**So that** I'm not blocked by internet connectivity

**Acceptance Criteria:**
- All features work offline
- Changes queued for sync
- Sync happens automatically when online
- User notified of sync status

## API Contracts

### Authentication

#### POST /api/auth/verify
Verify Auth0 JWT token

**Request Headers:**
```json
{
  "Authorization": "Bearer <auth0-jwt-token>"
}
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "id": "auth0-user-id",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

### Notes

#### GET /api/notes
List all notes for authenticated user

**Response:**
```json
{
  "notes": [
    {
      "id": "uuid",
      "userId": "auth0-user-id",
      "title": "Note Title",
      "content": "Note content",
      "tags": ["tag1", "tag2"],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z",
      "syncStatus": "synced"
    }
  ]
}
```

#### POST /api/notes/create
Create new note

**Request:**
```json
{
  "title": "Note Title",
  "content": "Note content",
  "tags": ["tag1", "tag2"]
}
```

**Response:**
```json
{
  "id": "uuid",
  "cloudId": "db-id",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Sync

#### GET /api/sync/pull?lastSyncTime=timestamp
Pull changes since last sync

**Response:**
```json
{
  "notes": [],
  "files": [],
  "tags": [],
  "deletions": {
    "notes": ["id1", "id2"],
    "files": ["id3"]
  },
  "syncTime": "2024-01-01T00:00:00Z"
}
```

#### POST /api/sync/push
Push local changes to cloud

**Request:**
```json
{
  "notes": [],
  "files": [],
  "tags": [],
  "deletions": {
    "notes": ["local-id-1"]
  }
}
```

## Data Models

### Note (Frontend - IndexedDB)
```typescript
interface Note {
  id?: number;              // Local IndexedDB ID
  userId?: string;          // Auth0 user ID (null for guest)
  cloudId?: string;         // Backend database ID
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  syncStatus?: 'synced' | 'pending' | 'conflict' | 'local';
}
```

### Note (Backend - PostgreSQL)
```sql
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted BOOLEAN DEFAULT FALSE,
  INDEX idx_user_id (user_id),
  INDEX idx_updated_at (updated_at)
);
```

### User
```typescript
interface User {
  id: string;              // Auth0 user ID
  email: string;
  name: string;
  picture?: string;
  authProvider: 'okta' | 'auth0';
  createdAt: Date;
  lastLoginAt: Date;
}
```

## Security Requirements

### Authentication
- ✅ Auth0 handles user authentication
- ✅ JWT tokens with short expiry (1 hour)
- 🔲 Automatic token refresh
- ✅ Secure token storage (localstorage with Auth0 SDK)
- ✅ HTTPS only in production

### Authorization
- ✅ All API endpoints verify JWT token
- ✅ Users can only access their own data
- ✅ Rate limiting: 100 requests/minute per user

### Data Protection
- ✅ Guest data never sent to server
- ✅ HTTPS encryption in transit
- ✅ PostgreSQL encryption at rest
- ✅ CSRF protection on state-changing endpoints

### Privacy
- ✅ Clear data retention policy
- ✅ User can export all data
- ✅ User can delete account and all data
- ✅ No tracking or analytics without consent

## Testing Requirements

### Unit Tests
- ✅ Database operations (Dexie queries)
- ✅ Sync service logic
- ✅ Conflict resolution
- ✅ Data transformations

### Integration Tests
- ✅ API endpoint responses
- ✅ Authentication flow
- ✅ Guest data migration
- ✅ Sync between devices

### E2E Tests
- ✅ Complete user flows
- ✅ Guest mode experience
- ✅ Login and sync
- ✅ Offline/online transitions

### Manual Testing Checklist
- [x] Guest mode works without login
- [x] Guest data persists across sessions
- [x] Login with Auth0 succeeds
- [ ] OAuth providers work
- [ ] Guest data migration dialog appears
- [ ] Merge option works correctly
- [ ] Real-time sync between devices
- [ ] Offline queue syncs when online
- [ ] Conflict resolution works
- [x] Logout works
- [ ] Account deletion works

## Deployment Requirements

### Infrastructure
- **Frontend Hosting**: Vercel
- **Backend**: Vercel Serverless Functions
- **Database**: Vercel Postgres or Neon
- **Real-time**: Pusher (free tier)
- **CDN**: Vercel Edge Network

### Environment Variables
```
# Frontend
VITE_AUTH0_DOMAIN
VITE_AUTH0_CLIENT_ID
VITE_AUTH0_REDIRECT_URI
VITE_API_URL
VITE_PUSHER_KEY
VITE_PUSHER_CLUSTER

# Backend
DATABASE_URL
AUTH0_CLIENT_ID
AUTH0_DOMAIN
AUTH0_ISSUER
PUSHER_APP_ID
PUSHER_KEY
PUSHER_SECRET
PUSHER_CLUSTER
```

### CI/CD
- ✅ Automatic deployment on push to main
- ✅ Preview deployments for PRs
- ✅ Automated tests run before deploy
- ✅ Database migrations run automatically

## Future Roadmap (v0.3.0+)

### Enhanced Features
- 🔮 Rich text editor for notes (Markdown, formatting)
- 🔮 Note templates
- 🔮 Bulk operations
- 🔮 Advanced search with filters
- 🔮 Note sharing (public links)
- 🔮 Collaboration (shared notes)

### PWA Support
- 🔮 Service worker for offline support
- 🔮 Install as app on desktop/mobile
- 🔮 Push notifications
- 🔮 Background sync

### Mobile Apps
- 🔮 React Native iOS app
- 🔮 React Native Android app
- 🔮 Native file system access

### Enterprise Features
- 🔮 Team workspaces
- 🔮 Role-based access control
- 🔮 Audit logs
- 🔮 SSO integration (SAML)

### Data Features
- 🔮 End-to-end encryption
- 🔮 Data export (JSON, CSV)
- 🔮 Data import from other apps
- 🔮 Automated backups

## Change Log

### v0.1.0 (Current)
- Initial release with guest mode
- Notes, files, and settings
- Local data persistence
- Dark mode support

### v0.2.0 (In Progress)
- Auth0 authentication (completed)
- Cloud sync (backend ready, frontend integration pending)
- Guest data migration (pending)
- Real-time sync across devices (pending)

## Dependencies

### Frontend
- React 19
- TypeScript 5.9
- Vite 8
- Tailwind CSS 4
- Dexie.js 4
- Zustand 5
- React Router 7
- @auth0/auth0-spa-js 2
- @auth0/auth0-react 2
- pusher-js 8

### Backend
- @vercel/node 3
- @prisma/client 5
- Pusher 5

### Dev Dependencies
- Prisma 5
- ESLint 9
- TypeScript ESLint 8
- @tailwindcss/postcss 4

## Glossary

- **Guest Mode**: Using the app without authentication, data stored locally only
- **Authenticated Mode**: Logged in with Auth0, data synced to cloud
- **Cloud Sync**: Synchronization of data between local IndexedDB and cloud database
- **Real-time Sync**: Immediate propagation of changes across all user's devices
- **Conflict Resolution**: Strategy for handling simultaneous edits from multiple devices
- **Sync Queue**: Queue of changes waiting to be synced when online
- **Serverless Functions**: Backend API endpoints that run on-demand (Vercel)
- **JWT**: JSON Web Token for authentication
- **IndexedDB**: Browser database for local storage
- **Prisma**: TypeScript ORM for database operations
