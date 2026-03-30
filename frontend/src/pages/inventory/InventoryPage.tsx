import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Plus,
  Minus,
  Search,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  FilterX,
  History,
} from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { apiClient } from '@/shared/api';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

// Types
interface StockItem {
  productId: string;
  productCode: string;
  productName: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  status: 'NORMAL' | 'LOW' | 'CRITICAL' | 'OVERSTOCK';
  lastMovement?: string;
}

interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  reference?: string;
  createdAt: string;
}

// Validation schema
const stockAdjustmentSchema = z.object({
  productId: z.string().min(1, 'validation.required'),
  quantity: z.number().min(1, 'validation.positive'),
  reason: z.string().min(5, 'validation.minLength'),
  type: z.enum(['ADD', 'REMOVE', 'ADJUST']),
});

type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentSchema>;

// Table Components
function Table({ className, ...props }: React.HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="relative w-full overflow-auto">
      <table className={`w-full caption-bottom text-sm ${className}`} {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={`[&_tr]:border-b ${className}`} {...props} />;
}

function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={`[&_tr:last-child]:border-0 ${className}`} {...props} />;
}

function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={`border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted ${className}`} {...props} />
  );
}

function TableHead({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={`h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 ${className}`} {...props} />
  );
}

function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={`p-4 align-middle [&:has([role=checkbox])]:pr-0 ${className}`} {...props} />;
}

export default function InventoryPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<string>('all');
  const [showAdjustDialog, setShowAdjustDialog] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState<'ADD' | 'REMOVE' | 'ADJUST'>('ADD');

  // Form
  const form = useForm<StockAdjustmentFormValues>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      productId: '',
      quantity: 1,
      reason: '',
      type: 'ADD',
    },
  });

  // Fetch inventory summary
  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['inventory', 'summary'],
    queryFn: async () => {
      const response = await apiClient.get('/api/products/inventory/summary');
      return response.data.data;
    },
  });

  // Fetch stock items
  const { data: stockData, isLoading } = useQuery({
    queryKey: ['inventory', 'stock', stockFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (stockFilter && stockFilter !== 'all') {
        params.append('status', stockFilter);
      }
      if (searchQuery) {
        params.append('q', searchQuery);
      }
      const response = await apiClient.get(`/api/stock/balance?${params}`);
      return response.data.data;
    },
  });

  // Fetch recent movements
  const { data: movementsData, isLoading: movementsLoading } = useQuery({
    queryKey: ['inventory', 'movements'],
    queryFn: async () => {
      const response = await apiClient.get('/api/stock/movements?limit=20');
      return response.data.data;
    },
  });

  // Stock adjustment mutation
  const adjustMutation = useMutation({
    mutationFn: async (data: StockAdjustmentFormValues) => {
      const endpoint = data.type === 'ADD'
        ? `/api/products/${data.productId}/inventory/add`
        : data.type === 'REMOVE'
        ? `/api/products/${data.productId}/inventory/remove`
        : `/api/products/${data.productId}/inventory/adjust`;

      const response = await apiClient.post(endpoint, {
        quantity: data.quantity,
        reason: data.reason,
      });
      return response.data.data;
    },
    onSuccess: () => {
      const message = adjustmentType === 'ADD'
        ? t('inventory.stockAdded')
        : adjustmentType === 'REMOVE'
        ? t('inventory.stockRemoved')
        : t('inventory.stockAdjusted');
      toast.success(message);
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      setShowAdjustDialog(false);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const handleAdjustment = (type: 'ADD' | 'REMOVE' | 'ADJUST') => {
    setAdjustmentType(type);
    form.setValue('type', type);
    setShowAdjustDialog(true);
  };

  const handleSubmit = (data: StockAdjustmentFormValues) => {
    adjustMutation.mutate(data);
  };

  const stockItems = stockData?.items || stockData || [];
  const movements = movementsData?.movements || movementsData || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CRITICAL':
        return <Badge variant="destructive">{t('inventory.critical')}</Badge>;
      case 'LOW':
        return <Badge variant="warning">{t('inventory.lowStock')}</Badge>;
      case 'OVERSTOCK':
        return <Badge variant="secondary">{t('inventory.overstock')}</Badge>;
      default:
        return <Badge variant="success">{t('inventory.normal')}</Badge>;
    }
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'PURCHASE':
      case 'ADD':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'SALE':
      case 'REMOVE':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <ArrowUpDown className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('inventory.title')}</h1>
          <p className="text-muted-foreground">
            {t('inventory.stockBalance')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleAdjustment('ADD')}>
            <Plus className="h-4 w-4 mr-2" />
            {t('inventory.addStock')}
          </Button>
          <Button variant="outline" onClick={() => handleAdjustment('REMOVE')}>
            <Minus className="h-4 w-4 mr-2" />
            {t('inventory.removeStock')}
          </Button>
          <Button onClick={() => handleAdjustment('ADJUST')}>
            <ArrowUpDown className="h-4 w-4 mr-2" />
            {t('inventory.adjustStock')}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('inventory.totalValue')}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {summaryData?.totalValue?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('products.title')}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {summaryData?.totalProducts || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('inventory.lowStock')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-warning">
                {summaryData?.lowStockCount || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('inventory.critical')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-destructive">
                {summaryData?.criticalCount || 0}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="stock" className="space-y-4">
        <TabsList>
          <TabsTrigger value="stock">{t('inventory.stockBalance')}</TabsTrigger>
          <TabsTrigger value="movements">{t('inventory.movements')}</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex flex-wrap gap-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t('common.search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder={t('common.status')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('common.all')}</SelectItem>
                    <SelectItem value="NORMAL">{t('inventory.normal')}</SelectItem>
                    <SelectItem value="LOW">{t('inventory.lowStock')}</SelectItem>
                    <SelectItem value="CRITICAL">{t('inventory.critical')}</SelectItem>
                    <SelectItem value="OVERSTOCK">{t('inventory.overstock')}</SelectItem>
                  </SelectContent>
                </Select>
                {(searchQuery || stockFilter !== 'all') && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSearchQuery('');
                      setStockFilter('all');
                    }}
                  >
                    <FilterX className="h-4 w-4 mr-2" />
                    {t('common.filter')}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stock Table */}
          <Card>
            <CardContent className="pt-4">
              {isLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : stockItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mb-4" />
                  <p>{t('common.noData')}</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('products.productCode')}</TableHead>
                      <TableHead>{t('products.productName')}</TableHead>
                      <TableHead className="text-center">{t('products.currentStock')}</TableHead>
                      <TableHead className="text-center">{t('products.minStock')}</TableHead>
                      <TableHead className="text-center">{t('products.maxStock')}</TableHead>
                      <TableHead>{t('common.status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockItems.map((item: StockItem) => (
                      <TableRow key={item.productId}>
                        <TableCell className="font-mono">{item.productCode}</TableCell>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell className="text-center font-bold">{item.currentStock}</TableCell>
                        <TableCell className="text-center text-muted-foreground">{item.minStock}</TableCell>
                        <TableCell className="text-center text-muted-foreground">{item.maxStock}</TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                {t('inventory.movements')}
              </CardTitle>
              <CardDescription>
                {t('products.stockMovements')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {movementsLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : movements.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <History className="h-12 w-12 mb-4" />
                  <p>{t('common.noData')}</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('common.date')}</TableHead>
                      <TableHead>{t('products.productName')}</TableHead>
                      <TableHead>{t('inventory.movementType')}</TableHead>
                      <TableHead className="text-center">{t('common.quantity')}</TableHead>
                      <TableHead className="text-center">{t('inventory.previousStock')}</TableHead>
                      <TableHead className="text-center">{t('inventory.newStock')}</TableHead>
                      <TableHead>{t('inventory.reason')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {movements.map((movement: StockMovement) => (
                      <TableRow key={movement.id}>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(movement.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-medium">{movement.productName}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getMovementIcon(movement.type)}
                            {t(`inventory.${movement.type.toLowerCase()}`)}
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-bold">
                          {movement.type === 'SALE' || movement.type === 'REMOVE' ? '-' : '+'}
                          {movement.quantity}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">
                          {movement.previousStock}
                        </TableCell>
                        <TableCell className="text-center">{movement.newStock}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {movement.reason || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Stock Adjustment Dialog */}
      <Dialog open={showAdjustDialog} onOpenChange={setShowAdjustDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {adjustmentType === 'ADD' && t('inventory.addStock')}
              {adjustmentType === 'REMOVE' && t('inventory.removeStock')}
              {adjustmentType === 'ADJUST' && t('inventory.adjustStock')}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>{t('products.title')} *</Label>
              <Input
                placeholder={t('products.productCode')}
                {...form.register('productId')}
                error={!!form.formState.errors.productId}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('common.quantity')} *</Label>
              <Input
                type="number"
                min="1"
                {...form.register('quantity', { valueAsNumber: true })}
                error={!!form.formState.errors.quantity}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('inventory.reason')} *</Label>
              <Input
                {...form.register('reason')}
                error={!!form.formState.errors.reason}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAdjustDialog(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={adjustMutation.isPending}
              >
                {t('common.confirm')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
