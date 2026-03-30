import { useTranslation } from 'react-i18next';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api';
import { Skeleton } from '@/shared/components/ui/skeleton';

// Simple chart placeholder
function SimpleChart() {
  return (
    <div className="h-[200px] flex items-end gap-1">
      {[40, 60, 35, 80, 55, 70, 45, 90, 65, 75, 50, 85].map((height, i) => (
        <div
          key={i}
          className="flex-1 bg-primary/20 rounded-t-sm hover:bg-primary/40 transition-colors"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();

  // Fetch KPI data
  const { data: kpiData, isLoading: kpiLoading } = useQuery({
    queryKey: ['analytics', 'kpi', 'today'],
    queryFn: async () => {
      const response = await apiClient.get('/api/analytics/kpi/today');
      return response.data.data;
    },
  });

  // Fetch low stock alerts
  const { data: lowStockData, isLoading: lowStockLoading } = useQuery({
    queryKey: ['stock', 'low-stock'],
    queryFn: async () => {
      const response = await apiClient.get('/api/stock/low-stock');
      return response.data.data;
    },
  });

  // Fetch recent sales
  const { data: recentSales, isLoading: salesLoading } = useQuery({
    queryKey: ['sales', 'recent'],
    queryFn: async () => {
      const response = await apiClient.get('/api/sales?limit=5&sortOrder=desc');
      return response.data.data;
    },
  });

  const stats = [
    {
      title: t('dashboard.todaySales'),
      value: kpiData?.todaySales?.toLocaleString() || '0',
      change: '+12%',
      changeType: 'positive',
      icon: DollarSign,
      color: 'bg-blue-500',
    },
    {
      title: t('dashboard.totalOrders'),
      value: kpiData?.totalOrders || '0',
      change: '+8%',
      changeType: 'positive',
      icon: ShoppingCart,
      color: 'bg-green-500',
    },
    {
      title: t('dashboard.customerCount'),
      value: kpiData?.customersCount || '0',
      change: '+3%',
      changeType: 'positive',
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: t('dashboard.averageOrder'),
      value: kpiData?.averageOrder?.toLocaleString() || '0',
      change: '-2%',
      changeType: 'negative',
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">
            {t('auth.welcomeBack')}, {user?.fullName || user?.username}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Clock className="mr-2 h-4 w-4" />
            {new Date().toLocaleDateString()}
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="card-hover">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              {kpiLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="flex items-center gap-1 text-xs mt-1">
                    {stat.changeType === 'positive' ? (
                      <ArrowUpRight className="h-3 w-3 text-green-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span
                      className={
                        stat.changeType === 'positive' ? 'text-green-500' : 'text-red-500'
                      }
                    >
                      {stat.change}
                    </span>
                    <span className="text-muted-foreground">{t('dashboard.viewAll')}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts and Lists */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Revenue Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>{t('dashboard.salesOverview')}</CardTitle>
            <CardDescription>{t('dashboard.revenueChart')}</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleChart />
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{t('dashboard.recentSales')}</CardTitle>
            <CardDescription>{t('dashboard.viewAll')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {salesLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))
              ) : recentSales?.sales?.length ? (
                recentSales.sales.slice(0, 5).map((sale: any, index: number) => (
                  <div key={sale.id || index} className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {sale.receiptNumber || `#${sale.id?.slice(0, 8)}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {sale.customerName || t('pos.walkInCustomer')}
                      </p>
                    </div>
                    <div className="text-sm font-medium">
                      {sale.total?.toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {t('common.noData')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts and Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Low Stock Alerts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                {t('dashboard.lowStock')}
              </CardTitle>
            </div>
            <Button variant="outline" size="sm">
              {t('dashboard.viewAll')}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockLoading ? (
                Array(3)
                  .fill(0)
                  .map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  ))
              ) : lowStockData?.length ? (
                lowStockData.slice(0, 5).map((item: any, index: number) => (
                  <div key={item.productId || index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t('inventory.currentStock')}: {item.currentStock} / {t('inventory.minStock')}: {item.minStock}
                      </p>
                    </div>
                    <Badge
                      variant={item.status === 'CRITICAL' ? 'destructive' : 'warning'}
                    >
                      {item.status === 'CRITICAL'
                        ? t('inventory.critical')
                        : t('inventory.lowStock')}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {t('common.noData')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.quickActions')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-auto flex-col py-4 gap-2">
                <ShoppingCart className="h-6 w-6" />
                <span>{t('nav.pos')}</span>
              </Button>
              <Button variant="outline" className="h-auto flex-col py-4 gap-2">
                <Package className="h-6 w-6" />
                <span>{t('products.addProduct')}</span>
              </Button>
              <Button variant="outline" className="h-auto flex-col py-4 gap-2">
                <Users className="h-6 w-6" />
                <span>{t('customers.addCustomer')}</span>
              </Button>
              <Button variant="outline" className="h-auto flex-col py-4 gap-2">
                <TrendingUp className="h-6 w-6" />
                <span>{t('nav.reports')}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
