# Frontend Setup Guide - React + TypeScript + Vite + Tailwind + shadcn/ui

## ✅ What's Configured

Your frontend is now set up with a modern, professional stack!

### Technologies

- ✅ **React 18** - Latest React features
- ✅ **TypeScript** - Type-safe development
- ✅ **Vite** - Lightning-fast dev server
- ✅ **Tailwind CSS** - Utility-first CSS
- ✅ **shadcn/ui** - Beautiful UI components
- ✅ **Axios** - HTTP client for API calls
- ✅ **Lucide React** - Modern icon library

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
pnpm install
```

This installs all dependencies including:
- Tailwind CSS & plugins
- shadcn/ui components (Radix UI)
- Axios for API calls
- Lucide icons

### 2. Start Development Server

```bash
pnpm dev
```

The frontend will start on http://localhost:3000

### 3. Start Backend

In another terminal:

```bash
cd backend
pnpm dev
```

The backend will start on http://localhost:4000

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ui/           # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       └── badge.tsx
│   ├── lib/
│   │   ├── utils.ts      # Utility functions (cn)
│   │   └── api.ts        # Axios configuration & API endpoints
│   ├── App.tsx           # Main component
│   ├── main.tsx          # Entry point
│   └── index.css         # Tailwind + custom styles
├── tailwind.config.js    # Tailwind configuration
├── postcss.config.js     # PostCSS configuration
├── vite.config.ts        # Vite configuration
├── tsconfig.json         # TypeScript configuration
└── components.json       # shadcn/ui configuration
```

## 🎨 shadcn/ui Components

### Currently Installed

1. **Button** - `@/components/ui/button`
   - Multiple variants: default, destructive, outline, secondary, ghost, link
   - Multiple sizes: default, sm, lg, icon

2. **Card** - `@/components/ui/card`
   - Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter

3. **Badge** - `@/components/ui/badge`
   - Variants: default, secondary, destructive, outline

### Adding More Components

To add more shadcn/ui components:

```bash
# Example: Add a dialog component
npx shadcn-ui@latest add dialog

# Add a form component
npx shadcn-ui@latest add form

# Add an input component
npx shadcn-ui@latest add input

# Add a toast notification
npx shadcn-ui@latest add toast
```

Visit https://ui.shadcn.com/docs/components for all available components.

## 🔧 API Configuration

### Axios Setup

The `src/lib/api.ts` file contains a pre-configured axios instance with:

- Base URL: http://localhost:4000
- Request/response interceptors
- Error handling
- Timeout configuration

### Using API Endpoints

```typescript
import { emailsAPI, classificationAPI } from '@/lib/api';

// Get recent emails
const { data } = await emailsAPI.getRecent(20);

// Search emails
const results = await emailsAPI.search('meeting');

// Get AI status
const status = await classificationAPI.getStatus();

// Get emails by category
const interested = await emailsAPI.getByCategory('Interested');
```

### Available API Modules

1. **emailsAPI** - Email management
   - getRecent()
   - search()
   - getByFolder()
   - getByAccount()
   - getUnread()
   - getByCategory()
   - getStats()

2. **classificationAPI** - AI classification
   - getStatus()
   - getCategories()
   - classifyText()
   - batchClassify()

3. **notificationsAPI** - Notifications
   - getStatus()
   - sendTest()
   - getStats()

4. **searchAPI** - Elasticsearch search
   - search()
   - getStatistics()
   - searchByFolder()
   - searchByAccount()

5. **healthAPI** - Health check
   - check()

## 🎨 Tailwind CSS

### Using Tailwind

Tailwind is configured with:
- Custom color palette (shadcn/ui theme)
- Dark mode support
- Custom animations
- Responsive utilities

Example usage:

```tsx
<div className="flex items-center gap-4 p-6 rounded-lg bg-card border">
  <h2 className="text-2xl font-bold">Title</h2>
  <p className="text-muted-foreground">Description</p>
</div>
```

### Theme Colors

The theme includes these semantic colors:
- `background` - Main background
- `foreground` - Main text
- `primary` - Primary actions
- `secondary` - Secondary actions
- `muted` - Muted text/backgrounds
- `accent` - Accent highlights
- `destructive` - Destructive actions
- `border` - Borders
- `card` - Card backgrounds

### Dark Mode

Dark mode is supported via the `dark` class:

```tsx
<html className="dark">
```

Toggle dark mode:

```typescript
document.documentElement.classList.toggle('dark');
```

## 🧩 Component Examples

### Button

```tsx
import { Button } from '@/components/ui/button';

<Button>Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
```

### Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description goes here</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content</p>
  </CardContent>
</Card>
```

### Badge

```tsx
import { Badge } from '@/components/ui/badge';

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="outline">Outline</Badge>
```

## 📱 Responsive Design

Tailwind's responsive utilities:

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
</div>
```

Breakpoints:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

## 🔨 Development Workflow

### 1. Create a New Component

```tsx
// src/components/EmailList.tsx
import { Card } from '@/components/ui/card';

export function EmailList() {
  return (
    <Card>
      {/* Your component */}
    </Card>
  );
}
```

### 2. Use API in Component

```tsx
import { useEffect, useState } from 'react';
import { emailsAPI } from '@/lib/api';

export function EmailList() {
  const [emails, setEmails] = useState([]);

  useEffect(() => {
    const fetchEmails = async () => {
      const { data } = await emailsAPI.getRecent();
      setEmails(data.emails);
    };
    fetchEmails();
  }, []);

  return (
    // Render emails
  );
}
```

### 3. Add Styling

```tsx
<div className="p-6 space-y-4">
  <h2 className="text-2xl font-bold">Emails</h2>
  <div className="grid gap-4">
    {/* Email items */}
  </div>
</div>
```

## 🎯 Example Features to Build

### Email Dashboard

```tsx
// Show email statistics
// Display recent emails
// Filter by category
// Search functionality
```

### Email Viewer

```tsx
// Display email details
// Show classification
// Action buttons
// Reply functionality
```

### Classification Manager

```tsx
// Test classification
// Batch classify emails
// View statistics
// Category breakdown
```

### Notification Settings

```tsx
// Configure Slack
// Set up webhooks
// Test notifications
// View notification history
```

## 🚀 Build for Production

```bash
# Build frontend
cd frontend
pnpm build

# Preview production build
pnpm preview
```

The built files will be in `frontend/dist/`.

## 🐛 Troubleshooting

### Module not found errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
pnpm install
```

### Tailwind styles not working

1. Check `tailwind.config.js` paths are correct
2. Ensure `index.css` has `@tailwind` directives
3. Restart dev server

### API connection issues

1. Verify backend is running on port 4000
2. Check `vite.config.ts` proxy configuration
3. Look for CORS errors in browser console

### TypeScript errors

```bash
# Check TypeScript configuration
pnpm tsc --noEmit

# Fix path aliases
# Make sure tsconfig.json has correct paths
```

## 📚 Resources

- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com
- **React**: https://react.dev
- **Vite**: https://vitejs.dev
- **Axios**: https://axios-http.com
- **Lucide Icons**: https://lucide.dev

## 🎨 Customization

### Change Theme Colors

Edit `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: 'hsl(221, 83%, 53%)', // Change this
        foreground: 'hsl(210, 40%, 98%)',
      },
    },
  },
}
```

### Add Custom Components

```bash
# Create new component
npx shadcn-ui@latest add select
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add dialog
```

### Modify Existing Components

Components are in `src/components/ui/`. You can edit them directly!

## 🏆 Best Practices

1. **Use TypeScript** - Define interfaces for all data
2. **Component Composition** - Break UI into small components
3. **Tailwind Utilities** - Use utility classes instead of custom CSS
4. **Error Handling** - Always handle API errors
5. **Loading States** - Show loading indicators
6. **Accessibility** - shadcn/ui components are accessible by default
7. **Responsive Design** - Test on mobile, tablet, desktop
8. **Code Organization** - Keep components small and focused

## 🎉 Next Steps

1. ✅ Install dependencies
2. ✅ Start dev server
3. ✅ Explore the dashboard
4. ✅ Customize components
5. ✅ Build your features
6. ✅ Deploy to production

**Happy coding!** 🚀

---

*Frontend Stack: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui + Axios*  
*Backend Integration: Full API support with axios*  
*Ready for Production: Optimized build configuration*

