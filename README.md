# Oni - Interactive Web App with Local Data Persistence

A modern, interactive web application built with React, TypeScript, and local-first data storage using IndexedDB and localStorage.

## Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Data Persistence**: 
  - IndexedDB (via Dexie.js) for structured data
  - localStorage for user preferences
- **Routing**: React Router DOM

## Features

### 📝 Notes Management
- Create, read, update, and delete notes
- Tag-based organization
- Full-text search functionality
- Real-time updates with Dexie React hooks
- All data stored locally in IndexedDB

### 📁 File Storage
- Upload any file type
- Store files locally in IndexedDB (no file size limits beyond browser storage)
- Download files anytime
- File metadata tracking (name, type, size, upload date)

### ⚙️ Settings
- User preferences stored in localStorage
- Theme selection (light/dark/system)
- Profile settings
- Notification preferences

## Project Structure

```
oni/
├── src/
│   ├── components/       # React components
│   │   ├── FileListItem.tsx
│   │   ├── FileUpload.tsx
│   │   ├── NoteCard.tsx
│   │   └── NoteForm.tsx
│   ├── db/              # Database layer
│   │   ├── schema.ts    # Dexie schema definitions
│   │   └── queries.ts   # Database queries
│   ├── hooks/           # Custom React hooks
│   │   ├── useFiles.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useNotes.ts
│   │   └── useTags.ts
│   ├── pages/           # Route pages
│   │   ├── Home.tsx
│   │   ├── Notes.tsx
│   │   ├── Files.tsx
│   │   └── Settings.tsx
│   ├── store/           # Zustand stores
│   │   └── appStore.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   ├── utils/           # Helper functions
│   │   └── helpers.ts
│   ├── App.tsx          # Main app with routing
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles with Tailwind
├── public/              # Static assets
└── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Data Storage Architecture

### IndexedDB (via Dexie)
Used for structured and large data:
- **Notes**: Title, content, tags, timestamps
- **Tags**: Name, color
- **Files**: Binary data (Blobs), metadata
- **Preferences**: Key-value pairs

Benefits:
- Handles GBs of storage
- Fast indexed queries
- Transactional
- Asynchronous API

### localStorage
Used for simple preferences:
- Theme selection
- UI state
- User preferences
- Max 5-10MB per domain

## Key Features

### Local-First Architecture
- All data stored on the user's device
- No server required
- Works offline by default
- Privacy-focused (no data sent to servers)

### Type Safety
- Full TypeScript coverage
- Type-safe database queries
- Compile-time error checking

### Modern UX
- Dark mode support
- Responsive design
- Fast and smooth interactions
- Real-time data updates

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style
- ESLint configured for React and TypeScript
- Modern React patterns (hooks, functional components)
- Modular architecture with clear separation of concerns

## Browser Compatibility

- Modern browsers with IndexedDB support (Chrome, Firefox, Safari, Edge)
- ES2023 features required

## Future Enhancements

Potential additions:
- PWA support with service workers for true offline capability
- Data export/import functionality
- Cloud sync (optional)
- Advanced search with filters
- Markdown support for notes
- File preview for images and PDFs
- Bulk operations

## License

MIT

## Contributing

Feel free to open issues and pull requests!
