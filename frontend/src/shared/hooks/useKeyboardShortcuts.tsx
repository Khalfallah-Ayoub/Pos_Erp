import { useEffect, useCallback, useState, createContext, useContext, ReactNode } from 'react';

// Default POS shortcuts configuration
export interface ShortcutAction {
  id: string;
  name: string;
  description: string;
  defaultKey: string;
  key: string;
  category: 'sales' | 'payment' | 'search' | 'tabs' | 'general';
  enabled: boolean;
}

export interface ShortcutsConfig {
  [key: string]: ShortcutAction;
}

// Default shortcuts
export const DEFAULT_SHORTCUTS: ShortcutsConfig = {
  showHelp: {
    id: 'showHelp',
    name: 'pos.shortcuts.showHelp',
    description: 'pos.shortcuts.showHelpDesc',
    defaultKey: 'F1',
    key: 'F1',
    category: 'general',
    enabled: true,
  },
  completeSale: {
    id: 'completeSale',
    name: 'pos.shortcuts.completeSale',
    description: 'pos.shortcuts.completeSaleDesc',
    defaultKey: 'F2',
    key: 'F2',
    category: 'sales',
    enabled: true,
  },
  newTab: {
    id: 'newTab',
    name: 'pos.shortcuts.newTab',
    description: 'pos.shortcuts.newTabDesc',
    defaultKey: 'F3',
    key: 'F3',
    category: 'tabs',
    enabled: true,
  },
  focusSearch: {
    id: 'focusSearch',
    name: 'pos.shortcuts.focusSearch',
    description: 'pos.shortcuts.focusSearchDesc',
    defaultKey: 'F4',
    key: 'F4',
    category: 'search',
    enabled: true,
  },
  clearCart: {
    id: 'clearCart',
    name: 'pos.shortcuts.clearCart',
    description: 'pos.shortcuts.clearCartDesc',
    defaultKey: 'F5',
    key: 'F5',
    category: 'sales',
    enabled: true,
  },
  focusBarcode: {
    id: 'focusBarcode',
    name: 'pos.shortcuts.focusBarcode',
    description: 'pos.shortcuts.focusBarcodeDesc',
    defaultKey: 'F6',
    key: 'F6',
    category: 'search',
    enabled: true,
  },
  selectCustomer: {
    id: 'selectCustomer',
    name: 'pos.shortcuts.selectCustomer',
    description: 'pos.shortcuts.selectCustomerDesc',
    defaultKey: 'F7',
    key: 'F7',
    category: 'sales',
    enabled: true,
  },
  focusDiscount: {
    id: 'focusDiscount',
    name: 'pos.shortcuts.discount',
    description: 'pos.shortcuts.discountDesc',
    defaultKey: 'F8',
    key: 'F8',
    category: 'sales',
    enabled: true,
  },
  paymentCash: {
    id: 'paymentCash',
    name: 'pos.cash',
    description: 'pos.shortcuts.cashDesc',
    defaultKey: 'F9',
    key: 'F9',
    category: 'payment',
    enabled: true,
  },
  paymentCard: {
    id: 'paymentCard',
    name: 'pos.card',
    description: 'pos.shortcuts.cardDesc',
    defaultKey: 'F10',
    key: 'F10',
    category: 'payment',
    enabled: true,
  },
  paymentDeferred: {
    id: 'paymentDeferred',
    name: 'pos.deferred',
    description: 'pos.shortcuts.deferredDesc',
    defaultKey: 'F11',
    key: 'F11',
    category: 'payment',
    enabled: true,
  },
  printReceipt: {
    id: 'printReceipt',
    name: 'pos.shortcuts.print',
    description: 'pos.shortcuts.printDesc',
    defaultKey: 'F12',
    key: 'F12',
    category: 'general',
    enabled: true,
  },
  closeDialog: {
    id: 'closeDialog',
    name: 'pos.shortcuts.closeDialog',
    description: 'pos.shortcuts.closeDialogDesc',
    defaultKey: 'Escape',
    key: 'Escape',
    category: 'general',
    enabled: true,
  },
};

const STORAGE_KEY = 'howchat_keyboard_shortcuts';

// Load shortcuts from localStorage
export function loadShortcuts(): ShortcutsConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to handle new shortcuts
      return { ...DEFAULT_SHORTCUTS, ...parsed };
    }
  } catch {
    console.error('Failed to load shortcuts from localStorage');
  }
  return { ...DEFAULT_SHORTCUTS };
}

// Save shortcuts to localStorage
export function saveShortcuts(shortcuts: ShortcutsConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcuts));
  } catch {
    console.error('Failed to save shortcuts to localStorage');
  }
}

// Reset shortcuts to defaults
export function resetShortcuts(): ShortcutsConfig {
  const defaults = { ...DEFAULT_SHORTCUTS };
  saveShortcuts(defaults);
  return defaults;
}

// Context for sharing shortcuts across components
interface ShortcutsContextType {
  shortcuts: ShortcutsConfig;
  updateShortcut: (id: string, key: string) => void;
  toggleShortcut: (id: string, enabled: boolean) => void;
  resetToDefaults: () => void;
  getShortcutKey: (id: string) => string;
  isShortcutEnabled: (id: string) => boolean;
}

const ShortcutsContext = createContext<ShortcutsContextType | null>(null);

export function ShortcutsProvider({ children }: { children: ReactNode }) {
  const [shortcuts, setShortcuts] = useState<ShortcutsConfig>(() => loadShortcuts());

  const updateShortcut = useCallback((id: string, key: string) => {
    setShortcuts((prev) => {
      const updated = {
        ...prev,
        [id]: { ...prev[id], key },
      };
      saveShortcuts(updated);
      return updated;
    });
  }, []);

  const toggleShortcut = useCallback((id: string, enabled: boolean) => {
    setShortcuts((prev) => {
      const updated = {
        ...prev,
        [id]: { ...prev[id], enabled },
      };
      saveShortcuts(updated);
      return updated;
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    const defaults = resetShortcuts();
    setShortcuts(defaults);
  }, []);

  const getShortcutKey = useCallback(
    (id: string) => shortcuts[id]?.key || '',
    [shortcuts]
  );

  const isShortcutEnabled = useCallback(
    (id: string) => shortcuts[id]?.enabled ?? true,
    [shortcuts]
  );

  return (
    <ShortcutsContext.Provider
      value={{
        shortcuts,
        updateShortcut,
        toggleShortcut,
        resetToDefaults,
        getShortcutKey,
        isShortcutEnabled,
      }}
    >
      {children}
    </ShortcutsContext.Provider>
  );
}

export function useShortcuts() {
  const context = useContext(ShortcutsContext);
  if (!context) {
    throw new Error('useShortcuts must be used within a ShortcutsProvider');
  }
  return context;
}

// Hook for handling keyboard shortcuts
interface ShortcutHandlers {
  [key: string]: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers, enabled = true) {
  const { shortcuts, isShortcutEnabled } = useShortcuts();

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs (unless it's a function key or Escape)
      const target = e.target as HTMLElement;
      const isInputFocused = ['INPUT', 'TEXTAREA'].includes(target.tagName);
      const isFunctionKey = e.key.startsWith('F') && !isNaN(Number(e.key.slice(1)));

      if (isInputFocused && !isFunctionKey && e.key !== 'Escape') {
        return;
      }

      // Build the key combination string
      let keyCombo = '';
      if (e.ctrlKey) keyCombo += 'Ctrl+';
      if (e.altKey) keyCombo += 'Alt+';
      if (e.shiftKey) keyCombo += 'Shift+';
      keyCombo += e.key;

      // Find matching shortcut
      for (const [actionId, handler] of Object.entries(handlers)) {
        const shortcut = shortcuts[actionId];
        if (!shortcut || !isShortcutEnabled(actionId)) continue;

        // Check if the key matches (case-insensitive for letters)
        const shortcutKey = shortcut.key.toLowerCase();
        const pressedKey = keyCombo.toLowerCase();

        if (shortcutKey === pressedKey || shortcut.key === e.key) {
          e.preventDefault();
          handler();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handlers, shortcuts, isShortcutEnabled]);
}

// Helper to format key for display
export function formatShortcutKey(key: string): string {
  return key
    .replace('Control', 'Ctrl')
    .replace('ArrowUp', '↑')
    .replace('ArrowDown', '↓')
    .replace('ArrowLeft', '←')
    .replace('ArrowRight', '→')
    .replace('Escape', 'Esc');
}

// Available keys for shortcuts
export const AVAILABLE_KEYS = [
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
  'Escape', 'Enter', 'Space', 'Tab',
  'Ctrl+A', 'Ctrl+B', 'Ctrl+D', 'Ctrl+E', 'Ctrl+F', 'Ctrl+G', 'Ctrl+H',
  'Ctrl+I', 'Ctrl+J', 'Ctrl+K', 'Ctrl+L', 'Ctrl+M', 'Ctrl+N', 'Ctrl+O',
  'Ctrl+P', 'Ctrl+Q', 'Ctrl+R', 'Ctrl+S', 'Ctrl+T', 'Ctrl+U', 'Ctrl+V',
  'Ctrl+W', 'Ctrl+X', 'Ctrl+Y', 'Ctrl+Z',
  'Ctrl+1', 'Ctrl+2', 'Ctrl+3', 'Ctrl+4', 'Ctrl+5',
  'Ctrl+6', 'Ctrl+7', 'Ctrl+8', 'Ctrl+9', 'Ctrl+0',
  'Alt+1', 'Alt+2', 'Alt+3', 'Alt+4', 'Alt+5',
  'Alt+6', 'Alt+7', 'Alt+8', 'Alt+9', 'Alt+0',
];
