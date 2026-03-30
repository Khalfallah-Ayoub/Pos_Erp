import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  RotateCcw,
  FilterX,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  Receipt,
} from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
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
import { apiClient } from '@/shared/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Types
interface Return {
  id: string;
  returnNumber: string;
  saleId: string;
  receiptNumber?: string;
  customerName?: string;
  reason: string;
  refundMethod?: string;
  refundAmount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  items: ReturnItem[];
  createdAt: string;
}

interface ReturnItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  condition?: string;
}

// Validation schema
const returnSchema = z.object({
  saleId: z.string().min(1, 'validation.required'),
  reason: z.string().min(5, 'validation.minLength'),
  refundMethod: z.string().optional(),
});

type ReturnFormValues = z.infer<typeof returnSchema>;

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

export default function ReturnsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);

  // Form
  const form = useForm<ReturnFormValues>({
    resolver: zodResolver(returnSchema),
    defaultValues: {
      saleId: '',
      reason: '',
      refundMethod: '',
    },
  });

  // Fetch returns
  const { data: returnsData, isLoading } = useQuery({
    queryKey: ['returns', page, statusFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (statusFilter && statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      if (searchQuery) {
        params.append('q', searchQuery);
      }
      const response = await apiClient.get(`/api/returns?${params}`);
      return response.data.data;
    },
  });

  // Create return
  const createMutation = useMutation({
    mutationFn: async (data: ReturnFormValues) => {
      const response = await apiClient.post('/api/returns', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('returns.returnCreated'));
      queryClient.invalidateQueries({ queryKey: ['returns'] });
      setShowDialog(false);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Approve return
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/api/returns/${id}/approve`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('returns.returnApproved'));
      queryClient.invalidateQueries({ queryKey: ['returns'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Reject return
  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/api/returns/${id}/reject`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('returns.returnRejected'));
      queryClient.invalidateQueries({ queryKey: ['returns'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const handleSubmit = (data: ReturnFormValues) => {
    createMutation.mutate(data);
  };

  const handleViewDetails = (returnItem: Return) => {
    setSelectedReturn(returnItem);
    setShowDetailsDialog(true);
  };

  const handleApprove = (id: string) => {
    if (confirm(t('common.confirm'))) {
      approveMutation.mutate(id);
    }
  };

  const handleReject = (id: string) => {
    if (confirm(t('common.confirm'))) {
      rejectMutation.mutate(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="success">{t('returns.completed')}</Badge>;
      case 'PENDING':
        return <Badge variant="warning">{t('returns.pending')}</Badge>;
      case 'APPROVED':
        return <Badge variant="default">{t('returns.approved')}</Badge>;
      case 'REJECTED':
        return <Badge variant="destructive">{t('returns.rejected')}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const returns = returnsData?.returns || returnsData || [];
  const pagination = returnsData?.pagination;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('returns.title')}</h1>
          <p className="text-muted-foreground">
            {t('common.total')}: {pagination?.total || returns.length} {t('returns.title').toLowerCase()}
          </p>
        </div>
        <Button onClick={() => {
          form.reset();
          setShowDialog(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          {t('returns.createReturn')}
        </Button>
      </div>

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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('common.status')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common.all')}</SelectItem>
                <SelectItem value="PENDING">{t('returns.pending')}</SelectItem>
                <SelectItem value="APPROVED">{t('returns.approved')}</SelectItem>
                <SelectItem value="REJECTED">{t('returns.rejected')}</SelectItem>
                <SelectItem value="COMPLETED">{t('returns.completed')}</SelectItem>
              </SelectContent>
            </Select>
            {(searchQuery || statusFilter !== 'all') && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                <FilterX className="h-4 w-4 mr-2" />
                {t('common.filter')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Returns Table */}
      <Card>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : returns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <RotateCcw className="h-12 w-12 mb-4" />
              <p>{t('common.noData')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('returns.returnDetails')}</TableHead>
                  <TableHead>{t('returns.originalSale')}</TableHead>
                  <TableHead>{t('common.date')}</TableHead>
                  <TableHead>{t('returns.returnReason')}</TableHead>
                  <TableHead className="text-right">{t('common.amount')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returns.map((returnItem: Return) => (
                  <TableRow key={returnItem.id} className="table-row-hover">
                    <TableCell className="font-mono font-medium">
                      <div className="flex items-center gap-2">
                        <RotateCcw className="h-4 w-4 text-muted-foreground" />
                        {returnItem.returnNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Receipt className="h-3 w-3 text-muted-foreground" />
                        {returnItem.receiptNumber || returnItem.saleId.slice(0, 8)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(returnItem.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {returnItem.reason}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {returnItem.refundAmount?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell>{getStatusBadge(returnItem.status)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewDetails(returnItem)}>
                            <Eye className="h-4 w-4 mr-2" />
                            {t('returns.returnDetails')}
                          </DropdownMenuItem>
                          {returnItem.status === 'PENDING' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleApprove(returnItem.id)}>
                                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                                {t('returns.approve')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleReject(returnItem.id)}>
                                <XCircle className="h-4 w-4 mr-2 text-red-500" />
                                {t('returns.reject')}
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                {t('common.page')} {pagination.page} / {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page <= 1}
                >
                  {t('common.previous')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= pagination.totalPages}
                >
                  {t('common.next')}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Return Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('returns.createReturn')}</DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>{t('returns.originalSale')} *</Label>
              <Input
                placeholder={t('sales.receiptNumber')}
                {...form.register('saleId')}
                error={!!form.formState.errors.saleId}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('returns.returnReason')} *</Label>
              <Input
                {...form.register('reason')}
                error={!!form.formState.errors.reason}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('returns.refundMethod')}</Label>
              <Select
                value={form.watch('refundMethod')}
                onValueChange={(v) => form.setValue('refundMethod', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">{t('pos.cash')}</SelectItem>
                  <SelectItem value="CARD">{t('pos.card')}</SelectItem>
                  <SelectItem value="CREDIT">{t('customers.balance')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
              >
                {t('common.submit')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Return Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {t('returns.returnDetails')} - {selectedReturn?.returnNumber}
            </DialogTitle>
          </DialogHeader>

          {selectedReturn && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t('returns.originalSale')}:</span>
                  <p className="font-medium">{selectedReturn.receiptNumber}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('common.date')}:</span>
                  <p className="font-medium">{new Date(selectedReturn.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('common.status')}:</span>
                  <p>{getStatusBadge(selectedReturn.status)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('returns.refundMethod')}:</span>
                  <p className="font-medium">{selectedReturn.refundMethod || '-'}</p>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground">{t('returns.returnReason')}:</span>
                <p className="font-medium">{selectedReturn.reason}</p>
              </div>

              {selectedReturn.items?.length > 0 && (
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">{t('returns.returnItems')}</h4>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('products.productName')}</TableHead>
                        <TableHead className="text-center">{t('common.quantity')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedReturn.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="flex justify-end">
                <div className="font-bold text-lg">
                  {t('common.total')}: {selectedReturn.refundAmount?.toLocaleString() || 0}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              {t('common.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
