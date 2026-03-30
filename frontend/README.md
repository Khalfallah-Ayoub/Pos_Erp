# Howchat POS - Frontend Desktop Application

A modern, production-ready Point of Sale (POS) and Inventory Management System built with Electron, React, TypeScript, and Tailwind CSS.

## Features

- **POS System**: Fast product search, barcode scanning, cart management, multiple payment methods
- **Inventory Management**: Stock tracking, movements, low stock alerts, adjustments
- **Product Management**: Categories, pricing, bulk operations
- **Customer Management**: CRM, credit limits, debt tracking
- **Supplier Management**: Purchase orders, payments, balances
- **Sales & Returns**: Full sales lifecycle, refunds, order management
- **Shifts & Tasks**: Employee management, shift tracking, task assignment
- **Reports & Analytics**: Dashboard, KPIs, financial reports
- **Multi-language**: English and Arabic (RTL) support
- **Dark Mode**: Full theme support with system preference detection
- **Offline Ready**: Works without constant internet connection

## Tech Stack

- **Electron.js** - Desktop application framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Beautiful components
- **React Query (TanStack Query)** - Server state management
- **Zustand** - Client state management
- **React Router v6** - Routing
- **i18next** - Internationalization
- **Axios** - HTTP client
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Recharts** - Charts and graphs

## Getting Started

### Prerequisites

- Node.js 18+ (v20 recommended)
- npm or yarn
- Backend server running on `http://localhost:3000`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Start with Electron
npm run electron:dev

# Build for production
npm run build

# Build Electron app
npm run electron:build
```

### Environment Variables

Create a `.env` file in the frontend root:

```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=Howchat POS
VITE_APP_VERSION=1.0.0
```

## Project Structure

```
frontend/
├── electron/                 # Electron main process
│   ├── main.js              # Main process entry
│   └── preload.js           # Preload script for IPC
├── src/
│   ├── app/                 # App-level setup
│   │   ├── providers/       # React context providers
│   │   └── routes/          # Routing configuration
│   ├── entities/            # Domain types/models
│   ├── features/            # Feature modules
│   │   ├── auth/           # Authentication
│   │   ├── pos/            # Point of Sale
│   │   ├── products/       # Products management
│   │   ├── inventory/      # Inventory management
│   │   └── ...             # Other features
│   ├── pages/              # Page components
│   ├── shared/             # Shared utilities
│   │   ├── api/            # API client
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # Utilities
│   │   └── utils/          # Helper functions
│   ├── widgets/            # Composed UI blocks
│   │   ├── header/
│   │   ├── sidebar/
│   │   └── layout/
│   ├── i18n/               # Internationalization
│   │   ├── locales/        # Translation files
│   │   └── index.ts        # i18n setup
│   ├── App.tsx             # Root component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── tests/                   # Test files
├── public/                  # Static assets
└── package.json
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run electron:dev` | Start with Electron (dev) |
| `npm run electron:build` | Build Electron app |
| `npm run test` | Run tests |
| `npm run lint` | Run ESLint |

## API Integration

The frontend integrates with the Howchat backend API. All API calls go through the centralized client at `src/shared/api/client.ts`.

### Available Endpoints

- **Auth**: `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/refresh`
- **Products**: `/api/products/*`
- **Categories**: `/api/categories/*`
- **Inventory**: `/api/stock/*`, `/api/inventory/*`
- **Customers**: `/api/customers/*`
- **Suppliers**: `/suppliers/*`
- **Sales**: `/api/sales/*`
- **Returns**: `/api/returns/*`
- **Debts**: `/api/debts/*`
- **Expenses**: `/api/expenses/*`
- **Shifts**: `/api/shifts/*`
- **Tasks**: `/api/tasks/*`
- **Analytics**: `/api/analytics/*`
- **Reports**: `/api/reports/*`

## Printing Support

Electron provides native printing capabilities for receipts:

```typescript
// Print receipt
await window.electronAPI?.printReceipt(htmlContent, {
  silent: true,
  printBackground: true,
  pageSize: { width: 80000, height: 297000 }, // 80mm thermal
});

// Get available printers
const printers = await window.electronAPI?.getPrinters();
```

## Internationalization

Supports English and Arabic (RTL):

```typescript
import { useTranslation } from 'react-i18next';

function Component() {
  const { t, i18n } = useTranslation();

  // Toggle language
  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en');
  };

  return <p>{t('common.hello')}</p>;
}
```

## Theme Support

Dark/Light mode with system preference detection:

```typescript
import { useTheme } from '@/app/providers/ThemeProvider';

function Component() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  return (
    <button onClick={() => setTheme('dark')}>
      Current: {resolvedTheme}
    </button>
  );
}
```

## Testing

```bash
# Run unit tests
npm run test

# Run with UI
npm run test:ui

# Run API integration tests (requires backend)
bash tests/api/test-api.sh
```

## Building for Production

### Web Build
```bash
npm run build
# Output: dist/
```

### Electron Build
```bash
npm run electron:build
# Output: dist-electron/
```

### Platform-Specific Builds
```bash
# Windows
npm run electron:build -- --win

# macOS
npm run electron:build -- --mac

# Linux
npm run electron:build -- --linux
```

## Authentication

The app uses JWT-based authentication:

1. Login with username/password
2. Receive access and refresh tokens
3. Access token sent with every request
4. Auto-refresh when token expires

## Permissions

Role-based access control:

- **ADMIN**: Full access to all features
- **WORKER**: Limited to sales, customers, basic inventory
- **DELIVERY_SUPERVISOR**: Task and delivery management

## Performance Optimizations

- React Query caching (5-minute stale time)
- Lazy loading routes
- Debounced search inputs
- Virtualized lists for large datasets
- Skeleton loaders for better UX

## License

MIT License - See LICENSE file for details.

## Support

For issues and questions, please open an issue in the repository.
