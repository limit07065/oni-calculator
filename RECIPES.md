# Common Tasks & Recipes

Quick reference for common development tasks.

## Running the App

### Development
```bash
npm run dev
```
App runs at: http://localhost:5173/

### Production Build
```bash
npm run build
npm run preview
```

## Working with Data

### Adding a New Field to Notes
1. Update type in `src/types/index.ts`
2. Update schema in `src/db/schema.ts` (may need version bump)
3. Update form in `src/components/NoteForm.tsx`
4. Update display in `src/components/NoteCard.tsx`

### Creating a New Data Type

Example: Adding "Tasks"

1. **Define Type** (`src/types/index.ts`):
```typescript
export interface Task {
  id?: number;
  title: string;
  completed: boolean;
  dueDate: Date;
}
```

2. **Add to Schema** (`src/db/schema.ts`):
```typescript
db.version(2).stores({
  // existing tables...
  tasks: '++id, title, completed, dueDate',
});
```

3. **Create Queries** (`src/db/queries.ts`):
```typescript
export const taskQueries = {
  getAll: async () => await db.tasks.toArray(),
  create: async (task) => await db.tasks.add(task),
  // ... more operations
};
```

4. **Create Hook** (`src/hooks/useTasks.ts`):
```typescript
export function useTasks() {
  const tasks = useLiveQuery(() => taskQueries.getAll(), []);
  return { tasks: tasks ?? [] };
}
```

5. **Create Page/Components** and wire everything up!

## Styling

### Adding Custom Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color',
    },
  },
}
```

### Using Custom Styles
In components:
```jsx
<div className="bg-primary text-white">...</div>
```

## Database Operations

### Clearing All Data (Dev Tool)
Add to your app:
```typescript
const clearAllData = async () => {
  await db.notes.clear();
  await db.tags.clear();
  await db.files.clear();
  localStorage.clear();
};
```

### Exporting Data
```typescript
const exportData = async () => {
  const notes = await db.notes.toArray();
  const blob = new Blob([JSON.stringify(notes, null, 2)], {
    type: 'application/json'
  });
  // Download blob...
};
```

### Importing Data
```typescript
const importData = async (jsonString: string) => {
  const notes = JSON.parse(jsonString);
  await db.notes.bulkAdd(notes);
};
```

## Adding New Routes

1. Create page component in `src/pages/`
2. Import in `App.tsx`
3. Add route:
```tsx
<Route path="/your-route" element={<YourPage />} />
```
4. Add navigation link in navbar

## State Management

### Adding Global State
In `src/store/appStore.ts`:
```typescript
interface AppState {
  // ... existing
  yourNewState: string;
  setYourNewState: (value: string) => void;
}

// In create function:
yourNewState: '',
setYourNewState: (value) => set({ yourNewState: value }),
```

### Using in Components
```typescript
const { yourNewState, setYourNewState } = useAppStore();
```

## Common UI Patterns

### Loading State
```tsx
if (isLoading) {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
    </div>
  );
}
```

### Empty State
```tsx
if (items.length === 0) {
  return (
    <div className="text-center py-12">
      <p className="text-gray-600 dark:text-gray-400">
        No items yet. Create your first one!
      </p>
    </div>
  );
}
```

### Confirmation Dialog
```tsx
const handleDelete = () => {
  if (window.confirm('Are you sure?')) {
    // Delete logic
  }
};
```

## Debugging

### Check IndexedDB
1. Open DevTools
2. Application tab
3. IndexedDB → OniDatabase
4. Inspect tables

### Check localStorage
1. Open DevTools
2. Application tab
3. Local Storage
4. View oni-app-storage

### Debug Database Queries
```typescript
const notes = await db.notes.toArray();
console.log('All notes:', notes);
```

## Performance Tips

### Lazy Load Heavy Components
```typescript
const HeavyComponent = lazy(() => import('./HeavyComponent'));
```

### Debounce Search
Already implemented in `src/utils/helpers.ts`:
```typescript
const debouncedSearch = debounce((query) => {
  // Search logic
}, 300);
```

### Optimize Large Lists
For 1000+ items, consider:
- Virtual scrolling
- Pagination
- Filtering on backend (if you add one)

## Testing Tips

### Test Data Persistence
1. Create data
2. Refresh page
3. Verify data still exists

### Test File Upload
Try various file types:
- Images (.jpg, .png)
- Documents (.pdf, .docx)
- Archives (.zip)
- Large files (>10MB)

### Test Dark Mode
1. Toggle theme in settings
2. Check all pages
3. Verify colors are readable

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy Options
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Server**: Any HTTP server (nginx, Apache)
- **Desktop**: Wrap with Tauri or Electron

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

## Troubleshooting

### "Module not found" Error
```bash
npm install
```

### TypeScript Errors
```bash
npm run build
# Fix reported errors
```

### Tailwind Classes Not Working
1. Check `tailwind.config.js` content paths
2. Verify `@import "tailwindcss"` in index.css
3. Restart dev server

### Database Not Updating
1. Check browser console for errors
2. Verify query is being called
3. Check IndexedDB in DevTools
4. Try clearing and recreating data

## Tips

- **Use TypeScript**: Catch errors early
- **Test locally**: Always test before deploying
- **Version your database**: Bump version when schema changes
- **Handle errors**: Always wrap async code in try-catch
- **Console.log**: Your best debugging friend!

## Resources

- [Dexie.js Docs](https://dexie.org/)
- [React Router Docs](https://reactrouter.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [Zustand Docs](https://docs.pmnd.rs/zustand)
