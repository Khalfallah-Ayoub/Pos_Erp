import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Warehouse,
  Users,
  Truck,
  ReceiptText,
  RotateCcw,
  Wallet,
  Receipt,
  Clock,
  ClipboardList,
  UserCog,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Store,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { Separator } from '@/shared/components/ui/separator';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  title: string;
  icon: React.ElementType;
  href: string;
  permission?: string;
}

const mainNavItems: NavItem[] = [
  { title: 'nav.dashboard', icon: LayoutDashboard, href: '/' },
  { title: 'nav.pos', icon: ShoppingCart, href: '/pos', permission: 'SALES' },
];

const inventoryNavItems: NavItem[] = [
  { title: 'nav.products', icon: Package, href: '/products', permission: 'PRODUCTS' },
  { title: 'nav.categories', icon: Tags, href: '/categories', permission: 'PRODUCTS' },
  { title: 'nav.inventory', icon: Warehouse, href: '/inventory', permission: 'INVENTORY' },
];

const salesNavItems: NavItem[] = [
  { title: 'nav.customers', icon: Users, href: '/customers', permission: 'CUSTOMERS' },
  { title: 'nav.suppliers', icon: Truck, href: '/suppliers', permission: 'SUPPLIERS' },
  { title: 'nav.sales', icon: ReceiptText, href: '/sales', permission: 'SALES' },
  { title: 'nav.returns', icon: RotateCcw, href: '/returns', permission: 'RETURNS' },
  { title: 'nav.debts', icon: Wallet, href: '/debts', permission: 'DEBTS' },
  { title: 'nav.expenses', icon: Receipt, href: '/expenses', permission: 'EXPENSES' },
];

const operationsNavItems: NavItem[] = [
  { title: 'nav.shifts', icon: Clock, href: '/shifts', permission: 'SHIFTS' },
  { title: 'nav.tasks', icon: ClipboardList, href: '/tasks', permission: 'TASKS' },
];

const adminNavItems: NavItem[] = [
  { title: 'nav.users', icon: UserCog, href: '/users' },
  { title: 'nav.reports', icon: BarChart3, href: '/reports', permission: 'REPORTS' },
  { title: 'nav.settings', icon: Settings, href: '/settings' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { hasPermission, isAdmin } = useAuth();
  const isRTL = i18n.language === 'ar';

  const renderNavItem = (item: NavItem, index: number) => {
    // Check permission
    if (item.permission && !hasPermission(item.permission, 'canView') && !isAdmin) {
      return null;
    }

    const isActive = location.pathname === item.href ||
      (item.href !== '/' && location.pathname.startsWith(item.href));

    const linkContent = (
      <NavLink
        key={index}
        to={item.href}
        className={({ isActive: active }) =>
          cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200',
            'hover:bg-accent hover:text-accent-foreground',
            active || isActive
              ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
              : 'text-muted-foreground'
          )
        }
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {!collapsed && <span className="truncate">{t(item.title)}</span>}
      </NavLink>
    );

    if (collapsed) {
      return (
        <Tooltip key={index} delayDuration={0}>
          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
          <TooltipContent side={isRTL ? "left" : "right"} className="flex items-center gap-4">
            {t(item.title)}
          </TooltipContent>
        </Tooltip>
      );
    }

    return linkContent;
  };

  const renderSection = (title: string, items: NavItem[]) => {
    const visibleItems = items.filter(item => {
      if (!item.permission) return true;
      return hasPermission(item.permission, 'canView') || isAdmin;
    });

    if (visibleItems.length === 0) return null;

    return (
      <div className="space-y-1">
        {!collapsed && (
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {t(title)}
          </p>
        )}
        {items.map(renderNavItem)}
      </div>
    );
  };

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'fixed top-0 z-40 h-screen border-e bg-card transition-all duration-300',
          collapsed ? 'w-[60px]' : 'w-[260px]'
        )}
        style={{
          insetInlineStart: 0,
        }}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="h-5 w-5" />
            </div>
            {!collapsed && (
              <span className="font-bold text-lg">{t('common.appName')}</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="h-[calc(100vh-8rem)]">
          <nav className="flex flex-col gap-4 p-3">
            {/* Main */}
            {mainNavItems.map(renderNavItem)}

            <Separator className="my-2" />

            {/* Inventory */}
            {renderSection('nav.products', inventoryNavItems)}

            <Separator className="my-2" />

            {/* Sales & CRM */}
            {renderSection('nav.sales', salesNavItems)}

            <Separator className="my-2" />

            {/* Operations */}
            {renderSection('nav.tasks', operationsNavItems)}

            {/* Admin (only for admins) */}
            {isAdmin && (
              <>
                <Separator className="my-2" />
                {renderSection('nav.settings', adminNavItems)}
              </>
            )}
          </nav>
        </ScrollArea>

        {/* Collapse Toggle */}
        <div className="absolute bottom-0 start-0 end-0 border-t p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center"
            onClick={onToggle}
          >
            {collapsed ? (
              isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                {isRTL ? <ChevronRight className="h-4 w-4 ms-2" /> : <ChevronLeft className="h-4 w-4 me-2" />}
                {t('common.close')}
              </>
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
