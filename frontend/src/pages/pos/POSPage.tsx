import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
} from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Separator } from '@/shared/components/ui/separator';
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
import { Label } from '@/shared/components/ui/label';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { apiClient, ApiResponse } from '@/shared/api';
import { cn } from '@/shared/lib/utils';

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

export default function POSPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'DEFERRED' | 'MIXED'>('CASH');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [amountReceived, setAmountReceived] = useState(0);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);

  // Focus search on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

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
      setCart([]);
      setSelectedCustomer(null);
      setDiscountPercent(0);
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

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const total = subtotal - discountAmount;
  const change = amountReceived - total;

  // Add item to cart
  const addToCart = useCallback((product: Product) => {
    if (product.currentStock <= 0) {
      toast.error(t('pos.outOfStock'));
      return;
    }

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);

      if (existingIndex >= 0) {
        const existing = prev[existingIndex];
        if (existing.quantity >= product.currentStock) {
          toast.error(t('pos.insufficientStock'));
          return prev;
        }

        const updated = [...prev];
        updated[existingIndex] = {
          ...existing,
          quantity: existing.quantity + 1,
          total: (existing.quantity + 1) * existing.sellingPrice,
        };
        return updated;
      }

      return [
        ...prev,
        {
          ...product,
          quantity: 1,
          total: product.sellingPrice,
        },
      ];
    });

    toast.success(t('pos.itemAdded'));
    setSearchQuery('');
    searchInputRef.current?.focus();
  }, [t]);

  // Update quantity
  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev.map((item) => {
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
      });
    });
  };

  // Remove item
  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
    toast.success(t('pos.itemRemoved'));
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    setDiscountPercent(0);
    setSelectedCustomer(null);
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
    if (cart.length === 0) {
      toast.error(t('pos.emptyCart'));
      return;
    }

    if (paymentMethod === 'CASH' && amountReceived < total) {
      toast.error(t('pos.insufficientAmount'));
      return;
    }

    const saleData = {
      customerId: selectedCustomer?.id || null,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.sellingPrice,
      })),
      paymentMethod,
      discountAmount,
      paidAmount: paymentMethod === 'DEFERRED' ? 0 : amountReceived || total,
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
        ${cart.map((item) => `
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

      {/* Right Side - Cart */}
      <Card className="w-96 flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              {t('pos.cart')} ({cart.length})
            </CardTitle>
            {cart.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart}>
                <X className="h-4 w-4 mr-1" />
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
            <User className="h-4 w-4 mr-2" />
            {selectedCustomer ? selectedCustomer.name : t('pos.selectCustomer')}
          </Button>
        </div>

        {/* Cart Items */}
        <ScrollArea className="flex-1 p-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8">
              <ShoppingCart className="h-12 w-12 mb-4" />
              <p>{t('pos.emptyCart')}</p>
              <p className="text-sm">{t('pos.addItems')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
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
                        size="icon-sm"
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={item.quantity >= item.currentStock}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="text-sm font-medium w-20 text-right">
                      {item.total.toLocaleString()}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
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
              type="number"
              min={0}
              max={100}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              className="h-8 w-20"
            />
            <span className="text-sm">%</span>
            <span className="flex-1 text-right text-sm text-red-500">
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
              variant={paymentMethod === 'CASH' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('CASH')}
              disabled={cart.length === 0}
            >
              <Banknote className="h-4 w-4 mr-2" />
              {t('pos.cash')}
            </Button>
            <Button
              variant={paymentMethod === 'CARD' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('CARD')}
              disabled={cart.length === 0}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              {t('pos.card')}
            </Button>
            <Button
              variant={paymentMethod === 'DEFERRED' ? 'default' : 'outline'}
              onClick={() => setPaymentMethod('DEFERRED')}
              disabled={cart.length === 0 || !selectedCustomer}
            >
              <Clock className="h-4 w-4 mr-2" />
              {t('pos.deferred')}
            </Button>
            <Button variant="outline" disabled={cart.length === 0}>
              <Printer className="h-4 w-4 mr-2" />
              {t('pos.holdOrder')}
            </Button>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={() => setShowPaymentDialog(true)}
            disabled={cart.length === 0}
            loading={createSaleMutation.isPending}
          >
            {t('pos.completeSale')} - {total.toLocaleString()}
          </Button>
        </CardFooter>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('pos.completeSale')}</DialogTitle>
            <DialogDescription>
              {t('pos.total')}: {total.toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {paymentMethod === 'CASH' && (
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

            {paymentMethod === 'DEFERRED' && !selectedCustomer && (
              <p className="text-destructive">
                {t('pos.selectCustomer')} {t('pos.deferred')}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCompleteSale}
              loading={createSaleMutation.isPending}
              disabled={
                (paymentMethod === 'CASH' && amountReceived < total) ||
                (paymentMethod === 'DEFERRED' && !selectedCustomer)
              }
            >
              {t('pos.completeSale')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Selection Dialog */}
      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('pos.selectCustomer')}</DialogTitle>
          </DialogHeader>

          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              <Button
                variant={!selectedCustomer ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => {
                  setSelectedCustomer(null);
                  setShowCustomerDialog(false);
                }}
              >
                <User className="h-4 w-4 mr-2" />
                {t('pos.walkInCustomer')}
              </Button>
              {customers?.map((customer: Customer) => (
                <Button
                  key={customer.id}
                  variant={selectedCustomer?.id === customer.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => {
                    setSelectedCustomer(customer);
                    setShowCustomerDialog(false);
                  }}
                >
                  <User className="h-4 w-4 mr-2" />
                  <div className="flex-1 text-left">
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
