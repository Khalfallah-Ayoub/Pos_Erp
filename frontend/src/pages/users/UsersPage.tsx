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
  Users,
  FilterX,
  Mail,
  Phone,
  Shield,
  UserCheck,
  UserX,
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
interface User {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: 'ADMIN' | 'WORKER' | 'DELIVERY_SUPERVISOR';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
}

// Validation schema
const userSchema = z.object({
  username: z.string().min(3, 'validation.minLength'),
  fullName: z.string().min(2, 'validation.minLength'),
  email: z.string().email('validation.email').optional().or(z.literal('')),
  phone: z.string().optional(),
  role: z.enum(['ADMIN', 'WORKER', 'DELIVERY_SUPERVISOR']),
  password: z.string().min(6, 'validation.minLength').optional(),
});

type UserFormValues = z.infer<typeof userSchema>;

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

export default function UsersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: '',
      fullName: '',
      email: '',
      phone: '',
      role: 'WORKER',
      password: '',
    },
  });

  // Fetch users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['users', page, roleFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (roleFilter && roleFilter !== 'all') {
        params.append('role', roleFilter);
      }
      if (searchQuery) {
        params.append('q', searchQuery);
      }
      const response = await apiClient.get(`/api/users?${params}`);
      return response.data.data;
    },
  });

  // Create user
  const createMutation = useMutation({
    mutationFn: async (data: UserFormValues) => {
      const response = await apiClient.post('/api/users', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('users.userCreated'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowDialog(false);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Update user
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UserFormValues }) => {
      const response = await apiClient.put(`/api/users/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('users.userUpdated'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowDialog(false);
      setEditingUser(null);
      form.reset();
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Activate user
  const activateMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/api/users/${id}/activate`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('users.userActivated'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Suspend user
  const suspendMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post(`/api/users/${id}/suspend`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('users.userSuspended'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  // Delete user
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/users/${id}`);
    },
    onSuccess: () => {
      toast.success(t('users.userDeleted'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const handleSubmit = (data: UserFormValues) => {
    if (editingUser) {
      // Remove password if empty
      const updateData = { ...data };
      if (!updateData.password) {
        delete updateData.password;
      }
      updateMutation.mutate({ id: editingUser.id, data: updateData });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.reset({
      username: user.username,
      fullName: user.fullName,
      email: user.email || '',
      phone: user.phone || '',
      role: user.role,
      password: '',
    });
    setShowDialog(true);
  };

  const handleActivate = (id: string) => {
    if (confirm(t('common.confirm'))) {
      activateMutation.mutate(id);
    }
  };

  const handleSuspend = (id: string) => {
    if (confirm(t('common.confirm'))) {
      suspendMutation.mutate(id);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm(t('confirmations.delete'))) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="success">{t('users.active')}</Badge>;
      case 'INACTIVE':
        return <Badge variant="secondary">{t('users.inactive')}</Badge>;
      case 'SUSPENDED':
        return <Badge variant="destructive">{t('users.suspended')}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Badge variant="default">{t('users.admin')}</Badge>;
      case 'WORKER':
        return <Badge variant="secondary">{t('users.worker')}</Badge>;
      case 'DELIVERY_SUPERVISOR':
        return <Badge variant="outline">{t('users.deliverySupervisor')}</Badge>;
      default:
        return <Badge>{role}</Badge>;
    }
  };

  const users = usersData?.users || usersData || [];
  const pagination = usersData?.pagination;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('users.title')}</h1>
          <p className="text-muted-foreground">
            {t('common.total')}: {pagination?.total || users.length} {t('users.title').toLowerCase()}
          </p>
        </div>
        <Button onClick={() => {
          setEditingUser(null);
          form.reset();
          setShowDialog(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          {t('users.addUser')}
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
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('users.role')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common.all')}</SelectItem>
                <SelectItem value="ADMIN">{t('users.admin')}</SelectItem>
                <SelectItem value="WORKER">{t('users.worker')}</SelectItem>
                <SelectItem value="DELIVERY_SUPERVISOR">{t('users.deliverySupervisor')}</SelectItem>
              </SelectContent>
            </Select>
            {(searchQuery || roleFilter !== 'all') && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                }}
              >
                <FilterX className="h-4 w-4 mr-2" />
                {t('common.filter')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mb-4" />
              <p>{t('common.noData')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('users.fullName')}</TableHead>
                  <TableHead>{t('users.username')}</TableHead>
                  <TableHead>{t('users.email')}</TableHead>
                  <TableHead>{t('users.phone')}</TableHead>
                  <TableHead>{t('users.role')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: User) => (
                  <TableRow key={user.id} className="table-row-hover">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{user.fullName}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">{user.username}</TableCell>
                    <TableCell>
                      {user.email ? (
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          {user.email}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.phone ? (
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          {user.phone}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>{getStatusBadge(user.status)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(user)}>
                            <Edit className="h-4 w-4 mr-2" />
                            {t('common.edit')}
                          </DropdownMenuItem>
                          {user.status !== 'ACTIVE' && (
                            <DropdownMenuItem onClick={() => handleActivate(user.id)}>
                              <UserCheck className="h-4 w-4 mr-2 text-green-500" />
                              {t('users.active')}
                            </DropdownMenuItem>
                          )}
                          {user.status === 'ACTIVE' && (
                            <DropdownMenuItem onClick={() => handleSuspend(user.id)}>
                              <UserX className="h-4 w-4 mr-2 text-warning" />
                              {t('users.suspended')}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(user.id)}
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

      {/* User Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? t('users.editUser') : t('users.addUser')}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('users.username')} *</Label>
                <Input
                  {...form.register('username')}
                  error={!!form.formState.errors.username}
                  disabled={!!editingUser}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('users.fullName')} *</Label>
                <Input {...form.register('fullName')} error={!!form.formState.errors.fullName} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('users.email')}</Label>
                <Input type="email" {...form.register('email')} error={!!form.formState.errors.email} />
              </div>
              <div className="space-y-2">
                <Label>{t('users.phone')}</Label>
                <Input {...form.register('phone')} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('users.role')} *</Label>
                <Select
                  value={form.watch('role')}
                  onValueChange={(v) => form.setValue('role', v as 'ADMIN' | 'WORKER' | 'DELIVERY_SUPERVISOR')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">{t('users.admin')}</SelectItem>
                    <SelectItem value="WORKER">{t('users.worker')}</SelectItem>
                    <SelectItem value="DELIVERY_SUPERVISOR">{t('users.deliverySupervisor')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{editingUser ? t('auth.newPassword') : t('auth.password')} {!editingUser && '*'}</Label>
                <Input
                  type="password"
                  {...form.register('password')}
                  error={!!form.formState.errors.password}
                  placeholder={editingUser ? t('common.optional') : ''}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingUser ? t('common.save') : t('common.add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
