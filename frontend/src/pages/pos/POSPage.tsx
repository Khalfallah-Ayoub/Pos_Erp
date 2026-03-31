import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDialogClose } from '@/shared/hooks/useDialogClose';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  User,
  CreditCard,
  Banknote,
  Clock,
  Printer,
  X,
  ShoppingCart,
  Barcode,
  Percent,
  PlusCircle,
  Keyboard,
  HelpCircle,
} from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Separator } from '@/shared/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { Label } from '@/shared/components/ui/label';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { apiClient, ApiResponse } from '@/shared/api';
import { cn } from '@/shared/lib/utils';
import { useKeyboardShortcuts, useShortcuts, formatShortcutKey } from '@/shared/hooks/useKeyboardShortcuts';

// Types
interface Product {
  id: string;
  code: string;
  name: string;
  barcode?: string;
  sellingPrice: number;
  costPrice: number;
  currentStock: number;
  categoryName?: string;
}

interface CartItem extends Product {
  quantity: number;
  total: number;
}

interface Customer {
  id: string;
  name: string;
  phone?: string;
  balance?: number;
}

interface POSTab {
  id: string;
  name: string;
  cart: CartItem[];
  selectedCustomer: Customer | null;
  paymentMethod: 'CASH' | 'CARD' | 'DEFERRED' | 'MIXED';
  discountPercent: number;
}

const createNewTab = (id: string, name: string): POSTab => ({
  id,
  name,
  cart: [],
  selectedCustomer: null,
  paymentMethod: 'CASH',
  discountPercent: 0,
});

export default function POSPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const { shortcuts } = useShortcuts();

  // Multi-tab state
  const [tabs, setTabs] = useState<POSTab[]>([createNewTab('tab-1', `${t('pos.cart')} 1`)]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [tabCounter, setTabCounter] = useState(1);

  // UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [amountReceived, setAmountReceived] = useState(0);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const discountInputRef = useRef<HTMLInputElement>(null);

  // Dialog hooks
  const { handleOpenChange: handlePaymentDialogChange, handleClose: handlePaymentDialogClose } = useDialogClose({
    onClose: setShowPaymentDialog,
    onResetCallback: () => setAmountReceived(0),
  });

  const { handleOpenChange: handleCustomerDialogChange, handleClose: handleCustomerDialogClose } = useDialogClose({
    onClose: setShowCustomerDialog,
  });

  const { handleOpenChange: handleShortcutsDialogChange, handleClose: handleShortcutsDialogClose } = useDialogClose({
    onClose: setShowShortcutsHelp,
  });


  // Get current tab
  const currentTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0];

  // Focus search on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  // Dynamic keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs (unless it's a function key or Escape)
      const target = e.target as HTMLElement;
      const isInputFocused = ['INPUT', 'TEXTAREA'].includes(target.tagName);
      const isFunctionKey = e.key.startsWith('F') && !isNaN(Number(e.key.slice(1)));

      if (isInputFocused && !isFunctionKey && e.key !== 'Escape') {
        return;
      }

      // Build the current key combination
      let pressedKey = e.key;
      if (e.ctrlKey && !e.key.startsWith('F')) pressedKey = `Ctrl+${e.key.toUpperCase()}`;
      else if (e.altKey && !e.key.startsWith('F')) pressedKey = `Alt+${e.key.toUpperCase()}`;

      // Check each shortcut
      const matchShortcut = (id: string) => {
        const shortcut = shortcuts[id];
        return shortcut?.enabled && (shortcut.key === e.key || shortcut.key === pressedKey);
      };

      if (matchShortcut('showHelp')) {
        e.preventDefault();
        setShowShortcutsHelp(true);
      } else if (matchShortcut('completeSale')) {
        e.preventDefault();
        if (currentTab.cart.length > 0) {
          setShowPaymentDialog(true);
        }
      } else if (matchShortcut('newTab')) {
        e.preventDefault();
        addNewTab();
      } else if (matchShortcut('focusSearch')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (matchShortcut('clearCart')) {
        e.preventDefault();
        if (currentTab.cart.length > 0) {
          clearCart();
          toast.success(t('pos.cartCleared'));
        }
      } else if (matchShortcut('focusBarcode')) {
        e.preventDefault();
        barcodeInputRef.current?.focus();
        barcodeInputRef.current?.select();
      } else if (matchShortcut('selectCustomer')) {
        e.preventDefault();
        setShowCustomerDialog(true);
      } else if (matchShortcut('focusDiscount')) {
        e.preventDefault();
        discountInputRef.current?.focus();
        discountInputRef.current?.select();
      } else if (matchShortcut('paymentCash')) {
        e.preventDefault();
        if (currentTab.cart.length > 0) {
          setPaymentMethod('CASH');
        }
      } else if (matchShortcut('paymentCard')) {
        e.preventDefault();
        if (currentTab.cart.length > 0) {
          setPaymentMethod('CARD');
        }
      } else if (matchShortcut('paymentDeferred')) {
        e.preventDefault();
        if (currentTab.cart.length > 0 && currentTab.selectedCustomer) {
          setPaymentMethod('DEFERRED');
        }
      } else if (matchShortcut('printReceipt')) {
        e.preventDefault();
        if (window.electronAPI?.printReceipt && currentTab.cart.length > 0) {
          handlePrintReceipt(null);
        }
      } else if (matchShortcut('closeDialog')) {
        // Close dialogs in order
        if (showPaymentDialog) {
          setShowPaymentDialog(false);
        } else if (showCustomerDialog) {
          setShowCustomerDialog(false);
        } else if (showShortcutsHelp) {
          setShowShortcutsHelp(false);
        } else {
          setSearchQuery('');
          searchInputRef.current?.blur();
        }
      } else if (e.ctrlKey && (e.key === '+' || e.key === '=')) {
        // Next tab (Ctrl+Plus)
        e.preventDefault();
        const currentIndex = tabs.findIndex(t => t.id === activeTabId);
        const nextIndex = (currentIndex + 1) % tabs.length;
        setActiveTabId(tabs[nextIndex].id);
      } else if (e.ctrlKey && e.key === '-') {
        // Previous tab (Ctrl+Minus)
        e.preventDefault();
        const currentIndex = tabs.findIndex(t => t.id === activeTabId);
        const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        setActiveTabId(tabs[prevIndex].id);
      } else if (e.ctrlKey && (e.key === 'w' || e.key === 'W')) {
        // Close tab (Ctrl+W)
        e.preventDefault();
        closeTab(activeTabId);
      } else if (e.ctrlKey && (e.key === 't' || e.key === 'T')) {
        // New tab (Ctrl+T)
        e.preventDefault();
        addNewTab();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTab, showPaymentDialog, showCustomerDialog, showShortcutsHelp, tabs, activeTabId, t, shortcuts]);

  // Search products
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['products', 'search', searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];
      const response = await apiClient.get<ApiResponse<Product[]>>(
        `/api/products/search?q=${encodeURIComponent(searchQuery)}&limit=20`
      );
      return response.data.data;
    },
    enabled: searchQuery.length >= 2,
  });

  // Get customers for customer selection
  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const response = await apiClient.get('/api/customers?limit=100');
      return response.data.data?.customers || response.data.data || [];
    },
  });

  // Create sale mutation
  const createSaleMutation = useMutation({
    mutationFn: async (saleData: any) => {
      const response = await apiClient.post('/api/sales', saleData);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(t('pos.saleCompleted'));
      // Clear current tab
      updateCurrentTab({
        cart: [],
        selectedCustomer: null,
        discountPercent: 0,
      });
      setAmountReceived(0);
      setShowPaymentDialog(false);
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });

      // Print receipt if Electron
      if (window.electronAPI?.printReceipt) {
        handlePrintReceipt(data);
      }
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Update current tab helper
  const updateCurrentTab = useCallback((updates: Partial<POSTab>) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTabId ? { ...tab, ...updates } : tab
      )
    );
  }, [activeTabId]);

  // Add new tab
  const addNewTab = () => {
    const newTabNumber = tabCounter + 1;
    const newTab = createNewTab(`tab-${newTabNumber}`, `${t('pos.cart')} ${newTabNumber}`);
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setTabCounter(newTabNumber);
    toast.success(`${t('pos.cart')} ${newTabNumber}`);
  };

  // Close tab
  const closeTab = (tabId: string) => {
    if (tabs.length === 1) {
      toast.error(t('pos.cannotCloseLastTab'));
      return;
    }

    const tabToClose = tabs.find((tab) => tab.id === tabId);
    if (tabToClose && tabToClose.cart.length > 0) {
      if (!confirm(t('confirmations.unsavedChanges'))) {
        return;
      }
    }

    setTabs((prev) => prev.filter((tab) => tab.id !== tabId));
    if (activeTabId === tabId) {
      const remainingTabs = tabs.filter((tab) => tab.id !== tabId);
      setActiveTabId(remainingTabs[0]?.id || 'tab-1');
    }
  };

  // Calculate totals for current tab
  const subtotal = currentTab.cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (subtotal * currentTab.discountPercent) / 100;
  const total = subtotal - discountAmount;
  const change = amountReceived - total;

  // Add item to cart
  const addToCart = useCallback((product: Product) => {
    if (product.currentStock <= 0) {
      toast.error(t('pos.outOfStock'));
      return;
    }

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;

        const existingIndex = tab.cart.findIndex((item) => item.id === product.id);

        if (existingIndex >= 0) {
          const existing = tab.cart[existingIndex];
          if (existing.quantity >= product.currentStock) {
            toast.error(t('pos.insufficientStock'));
            return tab;
          }

          const updatedCart = [...tab.cart];
          updatedCart[existingIndex] = {
            ...existing,
            quantity: existing.quantity + 1,
            total: (existing.quantity + 1) * existing.sellingPrice,
          };
          return { ...tab, cart: updatedCart };
        }

        return {
          ...tab,
          cart: [
            ...tab.cart,
            {
              ...product,
              quantity: 1,
              total: product.sellingPrice,
            },
          ],
        };
      })
    );

    toast.success(t('pos.itemAdded'));
    setSearchQuery('');
    searchInputRef.current?.focus();
  }, [activeTabId, t]);

  // Update quantity
  const updateQuantity = (productId: string, delta: number) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;

        return {
          ...tab,
          cart: tab.cart.map((item) => {
            if (item.id === productId) {
              const newQuantity = item.quantity + delta;
              if (newQuantity <= 0) return item;
              if (newQuantity > item.currentStock) {
                toast.error(t('pos.insufficientStock'));
                return item;
              }
              return {
                ...item,
                quantity: newQuantity,
                total: newQuantity * item.sellingPrice,
              };
            }
            return item;
          }),
        };
      })
    );
  };

  // Remove item
  const removeFromCart = (productId: string) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        return {
          ...tab,
          cart: tab.cart.filter((item) => item.id !== productId),
        };
      })
    );
    toast.success(t('pos.itemRemoved'));
  };

  // Clear cart
  const clearCart = () => {
    updateCurrentTab({
      cart: [],
      discountPercent: 0,
      selectedCustomer: null,
    });
  };

  // Handle barcode scan
  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput) return;

    try {
      const response = await apiClient.get<ApiResponse<Product>>(
        `/api/products/barcode/${encodeURIComponent(barcodeInput)}`
      );
      if (response.data.data) {
        addToCart(response.data.data);
      }
    } catch {
      toast.error(t('common.noResults'));
    }
    setBarcodeInput('');
    barcodeInputRef.current?.focus();
  };

  // Complete sale
  const handleCompleteSale = () => {
    if (currentTab.cart.length === 0) {
      toast.error(t('pos.emptyCart'));
      return;
    }

    if (currentTab.paymentMethod === 'CASH' && amountReceived < total) {
      toast.error(t('pos.insufficientAmount'));
      return;
    }

    const saleData = {
      customerId: currentTab.selectedCustomer?.id || null,
      items: currentTab.cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.sellingPrice,
      })),
      paymentMethod: currentTab.paymentMethod,
      discountAmount,
      paidAmount: currentTab.paymentMethod === 'DEFERRED' ? 0 : amountReceived || total,
      notes: '',
    };

    createSaleMutation.mutate(saleData);
  };

  // Print receipt
  const handlePrintReceipt = async (saleData: any) => {
    if (!window.electronAPI?.printReceipt) return;

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: monospace; font-size: 12px; width: 80mm; margin: 0; padding: 10px; }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .line { border-top: 1px dashed #000; margin: 10px 0; }
          .row { display: flex; justify-content: space-between; }
          .total { font-size: 16px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="center bold">Howchat POS</div>
        <div class="center">${new Date().toLocaleString()}</div>
        <div class="line"></div>
        ${currentTab.cart.map((item) => `
          <div class="row">
            <span>${item.name}</span>
            <span>${item.quantity} x ${item.sellingPrice}</span>
          </div>
        `).join('')}
        <div class="line"></div>
        <div class="row"><span>Subtotal:</span><span>${subtotal.toLocaleString()}</span></div>
        ${discountAmount > 0 ? `<div class="row"><span>Discount:</span><span>-${discountAmount.toLocaleString()}</span></div>` : ''}
        <div class="row total"><span>Total:</span><span>${total.toLocaleString()}</span></div>
        <div class="line"></div>
        <div class="center">${t('pos.thankYou')}</div>
      </body>
      </html>
    `;

    try {
      await window.electronAPI.printReceipt(receiptHTML, { silent: true });
    } catch (error) {
      console.error('Print failed:', error);
    }
  };

  // Set customer for current tab
  const setSelectedCustomer = (customer: Customer | null) => {
    updateCurrentTab({ selectedCustomer: customer });
    setShowCustomerDialog(false);
  };

  // Set payment method for current tab
  const setPaymentMethod = (method: 'CASH' | 'CARD' | 'DEFERRED' | 'MIXED') => {
    updateCurrentTab({ paymentMethod: method });
  };

  // Set discount for current tab
  const setDiscountPercent = (percent: number) => {
    updateCurrentTab({ discountPercent: percent });
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Left Side - Products */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Search & Barcode */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              placeholder={t('pos.searchProduct')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
            <div className="relative">
              <Barcode className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={barcodeInputRef}
                placeholder="Barcode"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-48 pl-9"
              />
            </div>
          </form>
        </div>

        {/* Products Grid */}
        <ScrollArea className="flex-1">
          {searchLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array(8)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-28" />
                ))}
            </div>
          ) : searchQuery && searchResults?.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {searchResults.map((product: Product) => (
                <Card
                  key={product.id}
                  className={cn(
                    'pos-item-card cursor-pointer',
                    product.currentStock <= 0 && 'opacity-50'
                  )}
                  onClick={() => addToCart(product)}
                >
                  <CardContent className="p-3">
                    <p className="font-medium text-sm truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.code}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold text-primary">
                        {product.sellingPrice.toLocaleString()}
                      </span>
                      <Badge
                        variant={product.currentStock > 0 ? 'secondary' : 'destructive'}
                        className="text-xs"
                      >
                        {product.currentStock}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : searchQuery ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Search className="h-12 w-12 mb-4" />
              <p>{t('common.noResults')}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <ShoppingCart className="h-12 w-12 mb-4" />
              <p>{t('pos.searchProduct')}</p>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right Side - Cart with Tabs */}
      <Card className="w-[420px] flex flex-col">
        {/* Tabs Header */}
        <div className="border-b px-2 pt-2">
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={cn(
                  'flex items-center gap-1 px-3 py-1.5 rounded-md text-sm cursor-pointer transition-colors min-w-fit',
                  activeTabId === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                )}
                onClick={() => setActiveTabId(tab.id)}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>{tab.name}</span>
                {tab.cart.length > 0 && (
                  <Badge variant="secondary" className="h-5 px-1.5 text-xs ms-1">
                    {tab.cart.length}
                  </Badge>
                )}
                {tabs.length > 1 && (
                  <button
                    className="ms-1 p-0.5 hover:bg-background/20 rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2"
              onClick={addNewTab}
            >
              <PlusCircle className="h-4 w-4" />
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => setShowShortcutsHelp(true)}
                  >
                    <Keyboard className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t('pos.shortcuts.title')} (F1)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              {currentTab.name} ({currentTab.cart.length})
            </CardTitle>
            {currentTab.cart.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart}>
                <X className="h-4 w-4 me-1" />
                {t('pos.clearCart')}
              </Button>
            )}
          </div>
        </CardHeader>

        <Separator />

        {/* Customer Selection */}
        <div className="p-3 border-b">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setShowCustomerDialog(true)}
          >
            <User className="h-4 w-4 me-2" />
            {currentTab.selectedCustomer ? currentTab.selectedCustomer.name : t('pos.selectCustomer')}
          </Button>
        </div>

        {/* Cart Items */}
        <ScrollArea className="flex-1 p-3">
          {currentTab.cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8">
              <ShoppingCart className="h-12 w-12 mb-4" />
              <p>{t('pos.emptyCart')}</p>
              <p className="text-sm">{t('pos.addItems')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentTab.cart.map((item) => (
                <div key={item.id} className="pos-cart-item">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.sellingPrice.toLocaleString()} x {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border rounded-md">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={item.quantity >= item.currentStock}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="text-sm font-medium w-20 text-end">
                      {item.total.toLocaleString()}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <Separator />

        {/* Totals */}
        <CardContent className="pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>{t('pos.subtotal')}</span>
            <span>{subtotal.toLocaleString()}</span>
          </div>

          {/* Discount */}
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-muted-foreground" />
            <Input
              ref={discountInputRef}
              type="number"
              min={0}
              max={100}
              value={currentTab.discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              className="h-8 w-20"
            />
            <span className="text-sm">%</span>
            <span className="flex-1 text-end text-sm text-red-500">
              -{discountAmount.toLocaleString()}
            </span>
          </div>

          <Separator className="my-2" />

          <div className="flex justify-between text-lg font-bold">
            <span>{t('pos.total')}</span>
            <span className="text-primary">{total.toLocaleString()}</span>
          </div>
        </CardContent>

        {/* Payment Buttons */}
        <CardFooter className="flex-col gap-2">
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button
              variant={currentTab.paymentMethod === 'CASH' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('CASH')}
              disabled={currentTab.cart.length === 0}
            >
              <Banknote className="h-4 w-4 me-2" />
              {t('pos.cash')}
            </Button>
            <Button
              variant={currentTab.paymentMethod === 'CARD' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('CARD')}
              disabled={currentTab.cart.length === 0}
            >
              <CreditCard className="h-4 w-4 me-2" />
              {t('pos.card')}
            </Button>
            <Button
              variant={currentTab.paymentMethod === 'DEFERRED' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('DEFERRED')}
              disabled={currentTab.cart.length === 0 || !currentTab.selectedCustomer}
            >
              <Clock className="h-4 w-4 me-2" />
              {t('pos.deferred')}
            </Button>
            <Button variant="outline" disabled={currentTab.cart.length === 0}>
              <Printer className="h-4 w-4 me-2" />
              {t('pos.holdOrder')}
            </Button>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={() => setShowPaymentDialog(true)}
            disabled={currentTab.cart.length === 0}
          >
            {t('pos.completeSale')} - {total.toLocaleString()}
          </Button>
        </CardFooter>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={handlePaymentDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('pos.completeSale')}</DialogTitle>
            <DialogDescription>
              {t('pos.total')}: {total.toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {currentTab.paymentMethod === 'CASH' && (
              <div className="space-y-2">
                <Label>{t('pos.amountReceived')}</Label>
                <Input
                  type="number"
                  value={amountReceived || ''}
                  onChange={(e) => setAmountReceived(Number(e.target.value))}
                  className="text-lg"
                  autoFocus
                />
                {amountReceived >= total && (
                  <p className="text-lg font-bold text-green-500">
                    {t('pos.change')}: {change.toLocaleString()}
                  </p>
                )}
              </div>
            )}

            {currentTab.paymentMethod === 'DEFERRED' && !currentTab.selectedCustomer && (
              <p className="text-destructive">
                {t('pos.selectCustomer')} {t('pos.deferred')}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handlePaymentDialogClose}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCompleteSale}
              disabled={
                createSaleMutation.isPending ||
                (currentTab.paymentMethod === 'CASH' && amountReceived < total) ||
                (currentTab.paymentMethod === 'DEFERRED' && !currentTab.selectedCustomer)
              }
            >
              {t('pos.completeSale')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Selection Dialog */}
      <Dialog open={showCustomerDialog} onOpenChange={handleCustomerDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('pos.selectCustomer')}</DialogTitle>
          </DialogHeader>

          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              <Button
                variant={!currentTab.selectedCustomer ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setSelectedCustomer(null)}
              >
                <User className="h-4 w-4 me-2" />
                {t('pos.walkInCustomer')}
              </Button>
              {customers?.map((customer: Customer) => (
                <Button
                  key={customer.id}
                  variant={currentTab.selectedCustomer?.id === customer.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <User className="h-4 w-4 me-2" />
                  <div className="flex-1 text-start">
                    <p>{customer.name}</p>
                    {customer.phone && (
                      <p className="text-xs text-muted-foreground">{customer.phone}</p>
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Keyboard Shortcuts Help Dialog */}
      <Dialog open={showShortcutsHelp} onOpenChange={handleShortcutsDialogChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              {t('pos.shortcuts.title')}
            </DialogTitle>
            <DialogDescription>
              {t('pos.shortcuts.description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Sales Shortcuts */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">{t('pos.shortcuts.sales')}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.completeSale')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.completeSale?.key || 'F2')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.clearCart')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.clearCart?.key || 'F5')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.selectCustomer')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.selectCustomer?.key || 'F7')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.discount')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.focusDiscount?.key || 'F8')}
                  </kbd>
                </div>
              </div>
            </div>

            {/* Payment Shortcuts */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">{t('pos.shortcuts.payment')}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.cash')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.paymentCash?.key || 'F9')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.card')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.paymentCard?.key || 'F10')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.deferred')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.paymentDeferred?.key || 'F11')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.print')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.printReceipt?.key || 'F12')}
                  </kbd>
                </div>
              </div>
            </div>

            {/* Search & Input Shortcuts */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">{t('pos.shortcuts.searchInput')}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.focusSearch')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.focusSearch?.key || 'F4')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.focusBarcode')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.focusBarcode?.key || 'F6')}
                  </kbd>
                </div>
              </div>
            </div>

            {/* Tab Management */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">{t('pos.shortcuts.tabs')}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.newTab')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.newTab?.key || 'F3')} / Ctrl+T
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.closeTab')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">Ctrl+W</kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.nextTab')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">Ctrl++</kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.prevTab')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">Ctrl+-</kbd>
                </div>
              </div>
            </div>

            {/* General */}
            <div>
              <h4 className="font-semibold text-sm mb-2 text-primary">{t('pos.shortcuts.general')}</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.showHelp')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.showHelp?.key || 'F1')}
                  </kbd>
                </div>
                <div className="flex justify-between items-center p-2 bg-muted rounded">
                  <span>{t('pos.shortcuts.closeDialog')}</span>
                  <kbd className="px-2 py-1 bg-background rounded text-xs font-mono">
                    {formatShortcutKey(shortcuts.closeDialog?.key || 'Escape')}
                  </kbd>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowShortcutsHelp(false)}>
              {t('common.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Extend Window interface for Electron API
declare global {
  interface Window {
    electronAPI?: {
      printReceipt: (content: string, options?: any) => Promise<any>;
      getPrinters: () => Promise<any[]>;
      platform: string;
      versions: {
        node: string;
        chrome: string;
        electron: string;
      };
    };
  }
}
