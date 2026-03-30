import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  DollarSign,
  Package,
  TrendingUp,
  TrendingDown,
  PieChart,
  BarChart3,
} from 'lucide-react';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Label } from '@/shared/components/ui/label';
import { apiClient } from '@/shared/api';

// Types
interface ReportSummary {
  totalSales: number;
  totalExpenses: number;
  totalProfit: number;
  salesCount: number;
  averageSale: number;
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

export default function ReportsPage() {
  const { t } = useTranslation();

  // State
  const today = new Date().toISOString().split('T')[0];
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [dateFrom, setDateFrom] = useState(firstDayOfMonth);
  const [dateTo, setDateTo] = useState(today);

  // Fetch daily summary
  const { data: dailyData, isLoading: dailyLoading } = useQuery({
    queryKey: ['reports', 'daily', today],
    queryFn: async () => {
      const response = await apiClient.get(`/api/reports/daily?date=${today}`);
      return response.data.data;
    },
  });

  // Fetch sales report
  const { data: salesReport, isLoading: salesLoading } = useQuery({
    queryKey: ['reports', 'sales', dateFrom, dateTo],
    queryFn: async () => {
      const response = await apiClient.get(`/api/reports/sales?from=${dateFrom}&to=${dateTo}`);
      return response.data.data;
    },
  });

  // Fetch inventory report
  const { data: inventoryReport, isLoading: inventoryLoading } = useQuery({
    queryKey: ['reports', 'inventory'],
    queryFn: async () => {
      const response = await apiClient.get('/api/reports/inventory');
      return response.data.data;
    },
  });

  // Fetch profit report
  const { data: profitReport, isLoading: profitLoading } = useQuery({
    queryKey: ['reports', 'profit', dateFrom, dateTo],
    queryFn: async () => {
      const response = await apiClient.get(`/api/analytics/profit/period?from=${dateFrom}&to=${dateTo}`);
      return response.data.data;
    },
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (type: string) => {
    // TODO: Implement download functionality
    console.log('Download', type);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('reports.title')}</h1>
          <p className="text-muted-foreground">
            {t('reports.dateRange')}: {dateFrom} - {dateTo}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            {t('reports.print')}
          </Button>
          <Button variant="outline" onClick={() => handleDownload('pdf')}>
            <Download className="h-4 w-4 mr-2" />
            {t('reports.download')}
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label>{t('reports.from')}</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('reports.to')}</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <Button onClick={() => {
              setDateFrom(firstDayOfMonth);
              setDateTo(today);
            }} variant="outline">
              {t('reports.monthlySummary')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalRevenue')}</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-green-600">
                {salesReport?.totalSales?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('shifts.totalExpenses')}</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-red-600">
                {salesReport?.totalExpenses?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.profitLoss')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {profitLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className={`text-2xl font-bold ${(profitReport?.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {profitReport?.profit?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalOrders')}</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {salesReport?.salesCount || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.averageOrder')}</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {salesReport?.averageSale?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Report Tabs */}
      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sales">{t('reports.salesReport')}</TabsTrigger>
          <TabsTrigger value="inventory">{t('reports.inventoryReport')}</TabsTrigger>
          <TabsTrigger value="financial">{t('reports.financialReport')}</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t('reports.salesReport')}
              </CardTitle>
              <CardDescription>
                {t('sales.byDateRange')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {salesLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('sales.completed')}</p>
                      <p className="text-2xl font-bold">{salesReport?.completedCount || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('sales.cancelled')}</p>
                      <p className="text-2xl font-bold text-red-600">{salesReport?.cancelledCount || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('sales.refunded')}</p>
                      <p className="text-2xl font-bold text-warning">{salesReport?.refundedCount || 0}</p>
                    </div>
                  </div>

                  {salesReport?.topProducts?.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">{t('dashboard.topProducts')}</h4>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('products.productName')}</TableHead>
                            <TableHead className="text-center">{t('common.quantity')}</TableHead>
                            <TableHead className="text-right">{t('common.total')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {salesReport.topProducts.slice(0, 10).map((product: any, index: number) => (
                            <TableRow key={index}>
                              <TableCell>{product.name}</TableCell>
                              <TableCell className="text-center">{product.quantity}</TableCell>
                              <TableCell className="text-right">{product.total?.toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {t('reports.inventoryReport')}
              </CardTitle>
              <CardDescription>
                {t('inventory.valuation')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {inventoryLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('products.title')}</p>
                      <p className="text-2xl font-bold">{inventoryReport?.totalProducts || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('inventory.totalValue')}</p>
                      <p className="text-2xl font-bold">{inventoryReport?.totalValue?.toLocaleString() || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('inventory.lowStock')}</p>
                      <p className="text-2xl font-bold text-warning">{inventoryReport?.lowStockCount || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('inventory.critical')}</p>
                      <p className="text-2xl font-bold text-red-600">{inventoryReport?.criticalCount || 0}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {t('reports.financialReport')}
              </CardTitle>
              <CardDescription>
                {t('reports.profitLoss')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {profitLoading ? (
                <div className="space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('dashboard.totalRevenue')}</p>
                      <p className="text-2xl font-bold text-green-600">{profitReport?.revenue?.toLocaleString() || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('inventory.totalCost')}</p>
                      <p className="text-2xl font-bold text-red-600">{profitReport?.cost?.toLocaleString() || 0}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">{t('products.profit')}</p>
                      <p className={`text-2xl font-bold ${(profitReport?.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {profitReport?.profit?.toLocaleString() || 0}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-muted-foreground">{t('products.profitMargin')}</p>
                    <p className={`text-3xl font-bold ${(profitReport?.margin || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {profitReport?.margin?.toFixed(2) || 0}%
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
