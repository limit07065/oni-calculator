# Oni - Quick Start Guide

This guide will help you get started with Oni, an interactive web app with local data persistence.

## What You Can Do

### 1. Create and Manage Notes
- Navigate to the Notes page
- Click "New Note" to create a note
- Add a title, content, and tags
- Search through your notes
- Edit or delete existing notes

### 2. Upload and Store Files
- Go to the Files page
- Click the upload area or drag files
- Files are stored locally in IndexedDB
- Download or delete files anytime

### 3. Customize Settings
- Visit the Settings page
- Set your username and email
- Choose your theme preference
- Enable/disable notifications

## Development

### Start Development Server
```bash
npm run dev
```
Open http://localhost:5173 in your browser.

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Data Storage

All your data is stored locally on your device:
- **Notes**: Stored in IndexedDB
- **Files**: Stored in IndexedDB (as Blobs)
- **Settings**: Stored in localStorage
- **App State**: Stored in localStorage (via Zustand)

## Key Features

- ✅ Fully offline-capable
- ✅ No server required
- ✅ Type-safe with TypeScript
- ✅ Real-time updates
- ✅ Dark mode support
- ✅ Responsive design
- ✅ Fast and efficient

## Project Structure Overview

```
src/
├── components/    # Reusable React components
├── db/           # Database schema and queries (Dexie)
├── hooks/        # Custom React hooks for data access
├── pages/        # Page components (routes)
├── store/        # Global state management (Zustand)
├── types/        # TypeScript type definitions
└── utils/        # Helper functions
```

## Next Steps

1. Explore the example components in the Notes and Files pages
2. Check out the database schema in `src/db/schema.ts`
3. Review the custom hooks in `src/hooks/`
4. Customize the UI components to fit your needs
5. Add your own features!

## Need Help?

- Check the main README.md for detailed documentation
- Review the TypeScript types in `src/types/`
- Look at the example components for implementation patterns
