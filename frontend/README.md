# Frontend

React + TypeScript + Vite frontend application.

## Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Fix ESLint errors
- `pnpm format` - Format code with Prettier

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
VITE_API_URL=http://localhost:5000
VITE_APP_ENV=development
```

Access environment variables in code:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Project Structure

```
src/
├── App.tsx         # Main application component
├── App.css         # Application styles
├── main.tsx        # Entry point
├── index.css       # Global styles
└── vite-env.d.ts   # Vite type definitions
```

## Adding Components

Create new components in `src/components/`:

```typescript
// src/components/MyComponent.tsx
interface MyComponentProps {
  title: string;
}

export const MyComponent = ({ title }: MyComponentProps) => {
  return <div>{title}</div>;
};
```

## API Calls

Use the fetch API or a library like axios:

```typescript
const response = await fetch('http://localhost:5000/api/items');
const data = await response.json();
```

