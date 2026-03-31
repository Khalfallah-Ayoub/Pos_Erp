import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppRoutes } from './app/routes';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { AuthProvider } from './features/auth/hooks/useAuth';
import { queryClient } from './shared/lib/queryClient';
import { ShortcutsProvider } from './shared/hooks/useKeyboardShortcuts';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider defaultTheme="system" storageKey="howchat-theme">
          <ShortcutsProvider>
            <AuthProvider>
              <AppRoutes />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  className: 'font-sans',
                }}
              />
            </AuthProvider>
          </ShortcutsProvider>
        </ThemeProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
