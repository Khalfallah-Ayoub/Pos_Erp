/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_ENABLE_OFFLINE_MODE: string;
  readonly VITE_ENABLE_PRINTER_SUPPORT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Electron API type definitions
interface ElectronAPI {
  printReceipt: (content: string, options?: PrintOptions) => Promise<{ success: boolean }>;
  getPrinters: () => Promise<PrinterInfo[]>;
  platform: string;
  versions: {
    node: string;
    chrome: string;
    electron: string;
  };
}

interface PrintOptions {
  silent?: boolean;
  printBackground?: boolean;
  deviceName?: string;
  pageSize?: { width: number; height: number } | string;
  margins?: {
    marginType?: 'default' | 'none' | 'printableArea' | 'custom';
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
}

interface PrinterInfo {
  name: string;
  displayName: string;
  description: string;
  status: number;
  isDefault: boolean;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
