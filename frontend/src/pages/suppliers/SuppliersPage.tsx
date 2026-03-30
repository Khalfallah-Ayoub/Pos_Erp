import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MoreHorizontal,
  Truck,
  FilterX,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  FileText,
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
import { Label } from '@/shared/components/ui/label';
import { apiClient } from '@/shared/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Types
interface Supplier {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  taxNumber?: string;
  balance: number;
  totalPurchases: number;
  isActive: boolean;
}

// Validation schema
const supplierSchema = z.object({
  name: z.string().min(2, 'validation.minLength'),
  phone: z.string().optional(),
  email: z.string().email('validation.email').optional().or(z.literal('')),
  address: z.string().optional(),
  taxNumber: z.string().optional(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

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

export default function SuppliersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  // Form
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      taxNumber: '',
    },
  });

  // Fetch suppliers
  const { data: suppliersData, isLoading } = useQuery({
    queryKey: ['suppliers', page, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (searchQuery) {
        params.append('q', searchQuery);
      }
      const response = await apiClient.get(`/api/suppliers?${params}`);
      return response.data.data;
    },
  });

  // Create supplier
  const createMutation = useMutation({
    mutationFn: async (data: SupplierFormValues) => {
      const response = await apiClient.post('/api/suppliers', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('suppliers.supplierCreated'));
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setShowDialog(false);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Update supplier
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: SupplierFormValues }) => {
      const response = await apiClient.put(`/api/suppliers/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('suppliers.supplierUpdated'));
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setShowDialog(false);
      setEditingSupplier(null);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Delete supplier
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/suppliers/${id}`);
    },
    onSuccess: () => {
      toast.success(t('suppliers.supplierDeleted'));
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Record payment
  const paymentMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      const response = await apiClient.post(`/api/suppliers/${id}/payment`, { amount });
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('suppliers.paymentRecorded'));
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setShowPaymentDialog(false);
      setSelectedSupplier(null);
      setPaymentAmount('');
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const handleSubmit = (data: SupplierFormValues) => {
    if (editingSupplier) {
      updateMutation.mutate({ id: editingSupplier.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    form.reset({
      name: supplier.name,
      phone: supplier.phone || '',
      email: supplier.email || '',
      address: supplier.address || '',
      taxNumber: supplier.taxNumber || '',
    });
    setShowDialog(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('confirmations.delete'))) {
      deleteMutation.mutate(id);
    }
  };

  const handleRecordPayment = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowPaymentDialog(true);
  };

  const handlePaymentSubmit = () => {
    if (selectedSupplier && paymentAmount) {
      paymentMutation.mutate({
        id: selectedSupplier.id,
        amount: parseFloat(paymentAmount),
      });
    }
  };

  const suppliers = suppliersData?.suppliers || suppliersData || [];
  const pagination = suppliersData?.pagination;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('suppliers.title')}</h1>
          <p className="text-muted-foreground">
            {t('common.total')}: {pagination?.total || suppliers.length} {t('suppliers.title').toLowerCase()}
          </p>
        </div>
        <Button onClick={() => {
          setEditingSupplier(null);
          form.reset();
          setShowDialog(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          {t('suppliers.addSupplier')}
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
            {searchQuery && (
              <Button
                variant="ghost"
                onClick={() => setSearchQuery('')}
              >
                <FilterX className="h-4 w-4 mr-2" />
                {t('common.filter')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <Card>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : suppliers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Truck className="h-12 w-12 mb-4" />
              <p>{t('common.noData')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('suppliers.supplierName')}</TableHead>
                  <TableHead>{t('suppliers.phone')}</TableHead>
                  <TableHead>{t('suppliers.taxNumber')}</TableHead>
                  <TableHead className="text-right">{t('suppliers.balance')}</TableHead>
                  <TableHead className="text-right">{t('suppliers.totalPurchases')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((supplier: Supplier) => (
                  <TableRow key={supplier.id} className="table-row-hover">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          <Truck className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{supplier.name}</p>
                          {supplier.email && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {supplier.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {supplier.phone ? (
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          {supplier.phone}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {supplier.taxNumber ? (
                        <div className="flex items-center gap-1">
                          <FileText className="h-3 w-3 text-muted-foreground" />
                          {supplier.taxNumber}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={supplier.balance > 0 ? 'text-red-600' : supplier.balance < 0 ? 'text-green-600' : ''}>
                        {supplier.balance.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {supplier.totalPurchases.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={supplier.isActive ? 'success' : 'secondary'}>
                        {supplier.isActive ? t('common.active') : t('common.inactive')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(supplier)}>
                            <Edit className="h-4 w-4 mr-2" />
                            {t('common.edit')}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRecordPayment(supplier)}>
                            <DollarSign className="h-4 w-4 mr-2" />
                            {t('suppliers.recordPayment')}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(supplier.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t('common.delete')}
                          </DropdownMenuItem>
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

      {/* Supplier Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingSupplier ? t('suppliers.editSupplier') : t('suppliers.addSupplier')}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>{t('suppliers.supplierName')} *</Label>
              <Input {...form.register('name')} error={!!form.formState.errors.name} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('suppliers.phone')}</Label>
                <Input {...form.register('phone')} />
              </div>
              <div className="space-y-2">
                <Label>{t('suppliers.email')}</Label>
                <Input type="email" {...form.register('email')} error={!!form.formState.errors.email} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('suppliers.taxNumber')}</Label>
              <Input {...form.register('taxNumber')} />
            </div>

            <div className="space-y-2">
              <Label>{t('suppliers.address')}</Label>
              <Input {...form.register('address')} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingSupplier ? t('common.save') : t('common.add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('suppliers.recordPayment')}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {selectedSupplier?.name}
            </div>
            <div className="space-y-2">
              <Label>{t('common.amount')} *</Label>
              <Input
                type="number"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowPaymentDialog(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handlePaymentSubmit}
              disabled={paymentMutation.isPending || !paymentAmount}
            >
              {t('common.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
