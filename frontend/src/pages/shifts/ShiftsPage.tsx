import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Search,
  Clock,
  Play,
  Square,
  DollarSign,
  TrendingDown,
  Calendar,
  User,
  CheckCircle,
  AlertTriangle,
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
import { Label } from '@/shared/components/ui/label';
import { apiClient } from '@/shared/api';
import { useAuth } from '@/features/auth/hooks/useAuth';

// Types
interface Shift {
  id: string;
  userId: string;
  userName?: string;
  date: string;
  startTime: string;
  endTime?: string;
  totalSales: number;
  totalExpenses: number;
  expectedCash: number;
  actualCash?: number;
  difference?: number;
  status: 'OPEN' | 'CLOSED' | 'RECONCILED';
  notes?: string;
}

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

export default function ShiftsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // State
  const [page, setPage] = useState(1);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [actualCash, setActualCash] = useState('');

  // Fetch current shift
  const { data: currentShift, isLoading: currentLoading } = useQuery({
    queryKey: ['shifts', 'current'],
    queryFn: async () => {
      const response = await apiClient.get('/api/shifts/current');
      return response.data.data;
    },
  });

  // Fetch shifts history
  const { data: shiftsData, isLoading } = useQuery({
    queryKey: ['shifts', page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      const response = await apiClient.get(`/api/shifts?${params}`);
      return response.data.data;
    },
  });

  // Open shift
  const openMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post('/api/shifts/open');
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('shifts.shiftOpened'));
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Close shift
  const closeMutation = useMutation({
    mutationFn: async (actualCash: number) => {
      const response = await apiClient.post('/api/shifts/close', { actualCash });
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('shifts.shiftClosed'));
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setShowCloseDialog(false);
      setActualCash('');
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const handleOpenShift = () => {
    if (confirm(t('common.confirm'))) {
      openMutation.mutate();
    }
  };

  const handleCloseShift = () => {
    if (actualCash) {
      closeMutation.mutate(parseFloat(actualCash));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="success">{t('common.active')}</Badge>;
      case 'CLOSED':
        return <Badge variant="secondary">{t('shifts.closeShift')}</Badge>;
      case 'RECONCILED':
        return <Badge variant="default">{t('shifts.reconcile')}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const shifts = shiftsData?.shifts || shiftsData || [];
  const pagination = shiftsData?.pagination;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('shifts.title')}</h1>
          <p className="text-muted-foreground">
            {t('shifts.shiftDetails')}
          </p>
        </div>
        {!currentShift ? (
          <Button onClick={handleOpenShift} disabled={openMutation.isPending}>
            <Play className="h-4 w-4 mr-2" />
            {t('shifts.openShift')}
          </Button>
        ) : (
          <Button variant="destructive" onClick={() => setShowCloseDialog(true)}>
            <Square className="h-4 w-4 mr-2" />
            {t('shifts.closeShift')}
          </Button>
        )}
      </div>

      {/* Current Shift Card */}
      {currentLoading ? (
        <Card>
          <CardContent className="pt-6">
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : currentShift ? (
        <Card className="border-green-500/50 bg-green-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              {t('shifts.currentShift')}
            </CardTitle>
            <CardDescription>
              {t('shifts.startTime')}: {new Date(currentShift.startTime).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{t('shifts.totalSales')}</p>
                <p className="text-2xl font-bold text-green-600">
                  {currentShift.totalSales?.toLocaleString() || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{t('shifts.totalExpenses')}</p>
                <p className="text-2xl font-bold text-red-600">
                  {currentShift.totalExpenses?.toLocaleString() || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{t('shifts.expectedCash')}</p>
                <p className="text-2xl font-bold">
                  {currentShift.expectedCash?.toLocaleString() || 0}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">{t('shifts.cashBalance')}</p>
                <p className="text-2xl font-bold text-blue-600">
                  {(currentShift.totalSales - currentShift.totalExpenses).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-warning/50 bg-warning/5">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-warning mx-auto mb-4" />
              <h3 className="font-medium text-lg">{t('shifts.noActiveShift')}</h3>
              <p className="text-muted-foreground text-sm mt-1">
                {t('shifts.openShift')}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('shifts.totalSales')}</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {currentShift?.totalSales?.toLocaleString() || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('shifts.totalExpenses')}</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {currentShift?.totalExpenses?.toLocaleString() || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('shifts.expectedCash')}</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentShift?.expectedCash?.toLocaleString() || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('pos.cashier')}</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {user?.fullName || user?.username || '-'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Shifts History */}
      <Card>
        <CardHeader>
          <CardTitle>{t('shifts.shiftSummary')}</CardTitle>
          <CardDescription>{t('debts.paymentHistory')}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : shifts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Clock className="h-12 w-12 mb-4" />
              <p>{t('common.noData')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('common.date')}</TableHead>
                  <TableHead>{t('pos.cashier')}</TableHead>
                  <TableHead>{t('shifts.startTime')}</TableHead>
                  <TableHead>{t('shifts.endTime')}</TableHead>
                  <TableHead className="text-right">{t('shifts.totalSales')}</TableHead>
                  <TableHead className="text-right">{t('shifts.totalExpenses')}</TableHead>
                  <TableHead className="text-right">{t('shifts.difference')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shifts.map((shift: Shift) => (
                  <TableRow key={shift.id}>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {new Date(shift.date).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>{shift.userName || '-'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(shift.startTime).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {shift.endTime ? new Date(shift.endTime).toLocaleTimeString() : '-'}
                    </TableCell>
                    <TableCell className="text-right text-green-600 font-medium">
                      {shift.totalSales.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-red-600 font-medium">
                      {shift.totalExpenses.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {shift.difference !== undefined ? (
                        <span className={shift.difference >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {shift.difference >= 0 ? '+' : ''}{shift.difference.toLocaleString()}
                        </span>
                      ) : '-'}
                    </TableCell>
                    <TableCell>{getStatusBadge(shift.status)}</TableCell>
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

      {/* Close Shift Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('shifts.closeShift')}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm">
              <span className="text-muted-foreground">{t('shifts.expectedCash')}:</span>
              <p className="font-bold text-lg">{currentShift?.expectedCash?.toLocaleString() || 0}</p>
            </div>

            <div className="space-y-2">
              <Label>{t('shifts.actualCash')} *</Label>
              <Input
                type="number"
                step="0.01"
                value={actualCash}
                onChange={(e) => setActualCash(e.target.value)}
                placeholder={t('shifts.actualCash')}
              />
            </div>

            {actualCash && currentShift?.expectedCash && (
              <div className="p-3 rounded-lg bg-muted">
                <span className="text-sm text-muted-foreground">{t('shifts.difference')}:</span>
                <p className={`font-bold text-lg ${parseFloat(actualCash) - currentShift.expectedCash >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {(parseFloat(actualCash) - currentShift.expectedCash).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCloseDialog(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleCloseShift}
              disabled={closeMutation.isPending || !actualCash}
            >
              {t('shifts.closeShift')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
