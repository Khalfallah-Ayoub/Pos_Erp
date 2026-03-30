const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Printing
  printReceipt: (content, options) => ipcRenderer.invoke('print-receipt', { content, options }),
  getPrinters: () => ipcRenderer.invoke('get-printers'),

  // Platform info
  platform: process.platform,

  // App info
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
});
