# Implementation Guide

This document provides an overview of the key implementation patterns used in Oni.

## Database Layer (IndexedDB with Dexie)

### Schema Definition (`src/db/schema.ts`)
```typescript
// Define your database tables and indexes
db.version(1).stores({
  notes: '++id, title, createdAt, updatedAt, *tags',
  tags: '++id, &name',
  files: '++id, name, type, uploadedAt',
  preferences: 'key',
});
```

### Query Layer (`src/db/queries.ts`)
All database operations are centralized in query functions:
- CRUD operations for notes, tags, files
- Search and filter capabilities
- Type-safe queries

## Custom Hooks Pattern

### Data Hooks (`src/hooks/`)
Each data type has a corresponding hook that uses `useLiveQuery` from Dexie:

```typescript
// Example: useNotes hook
const { notes, createNote, updateNote, deleteNote } = useNotes();
```

Benefits:
- Real-time updates when data changes
- Automatic re-rendering
- Clean API for components

### LocalStorage Hook (`src/hooks/useLocalStorage.ts`)
Simple API for localStorage access with React state:

```typescript
const [value, setValue, removeValue] = useLocalStorage('key', defaultValue);
```

## State Management (Zustand)

### App Store (`src/store/appStore.ts`)
Global application state with persistence:
- Theme preferences
- UI state (sidebar, search)
- Automatically synced to localStorage

```typescript
const { theme, setTheme } = useAppStore();
```

## Component Architecture

### Page Components (`src/pages/`)
- **Home**: Landing page with navigation
- **Notes**: Full CRUD interface for notes
- **Files**: File upload and management
- **Settings**: User preferences

### Reusable Components (`src/components/`)
- **NoteForm**: Create/edit note form
- **NoteCard**: Display note with actions
- **FileUpload**: Drag-and-drop file upload
- **FileListItem**: File display with download/delete

## TypeScript Types (`src/types/`)

All data structures are strongly typed:
```typescript
interface Note {
  id?: number;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

## Utility Functions (`src/utils/helpers.ts`)

Helper functions for common tasks:
- `formatDate()`: Format dates for display
- `formatFileSize()`: Convert bytes to readable format
- `debounce()`: Debounce function calls
- `truncate()`: Truncate long strings

## Routing (React Router)

### Route Structure (`src/App.tsx`)
```
/ -> Home
/notes -> Notes page
/files -> Files page
/settings -> Settings page
```

Navigation is handled with React Router DOM's `Link` component.

## Styling (Tailwind CSS v4)

Using the new Tailwind v4 syntax:
- Import: `@import "tailwindcss";` in index.css
- Utility classes applied directly in JSX
- Dark mode support via `dark:` prefix
- Responsive design with `md:`, `lg:` prefixes

## Data Persistence Strategy

### When to use IndexedDB:
- Structured data (notes, tags)
- Large files (blobs)
- Data requiring queries/filters
- Data with relationships

### When to use localStorage:
- Simple preferences (theme, username)
- UI state
- Small data (< 5MB)
- Key-value pairs

## Performance Optimizations

1. **Lazy Loading**: Database queries only run when needed
2. **Live Queries**: Dexie's `useLiveQuery` only re-renders when data changes
3. **Debouncing**: Search inputs are debounced to reduce query frequency
4. **Optimistic UI**: Zustand updates UI immediately, syncs to storage async

## Error Handling

- Try-catch blocks for async operations
- User-friendly error messages
- Console logging for debugging
- Confirmation dialogs for destructive actions

## Testing the App

1. **Create Notes**: Test CRUD operations
2. **Upload Files**: Test different file types and sizes
3. **Search**: Test search functionality
4. **Persistence**: Refresh page, verify data persists
5. **Theme**: Test dark/light mode switching

## Extending the App

### Adding a New Data Type

1. Add interface to `src/types/index.ts`
2. Add table to `src/db/schema.ts`
3. Create queries in `src/db/queries.ts`
4. Create hook in `src/hooks/`
5. Create components and page

### Adding a New Feature

1. Design the feature
2. Update database schema if needed
3. Create/update components
4. Add routing if needed
5. Test thoroughly

## Best Practices

1. **Always use TypeScript types**: Don't use `any`
2. **Centralize database operations**: Use query functions
3. **Handle async errors**: Use try-catch
4. **Keep components small**: Single responsibility
5. **Use hooks for logic**: Separate logic from UI
6. **Test locally first**: Verify data persistence

## Common Patterns

### Creating a Resource
```typescript
const handleCreate = async (data) => {
  try {
    await createResource(data);
    // Success feedback
  } catch (error) {
    // Error handling
  }
};
```

### Updating with Optimistic UI
```typescript
// Update UI immediately
setState(newState);

// Sync to database
await updateInDatabase(newState);
```

### Loading States
```typescript
const { data, isLoading } = useData();

if (isLoading) return <Spinner />;
return <DataDisplay data={data} />;
```

## Troubleshooting

### Database not persisting
- Check browser storage settings
- Verify IndexedDB is enabled
- Check browser console for errors

### Build errors
- Run `npm install` to ensure dependencies
- Check TypeScript errors with `npm run build`
- Verify all imports are correct

### Styling not working
- Ensure Tailwind config is correct
- Check that `@import "tailwindcss"` is in index.css
- Verify PostCSS config has `@tailwindcss/postcss`

## Resources

- [Dexie Documentation](https://dexie.org/)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [React Router Documentation](https://reactrouter.com/)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/)
