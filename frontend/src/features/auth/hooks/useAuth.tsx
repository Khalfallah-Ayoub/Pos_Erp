import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useAuthStore, User } from '../stores/authStore';
import { authApi, LoginCredentials, ChangePasswordData } from '../api/authApi';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (data: ChangePasswordData) => Promise<void>;
  hasPermission: (feature: string, action: 'canView' | 'canCreate' | 'canEdit' | 'canDelete') => boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    login: storeLogin,
    logout: storeLogout,
    setUser,
    setLoading,
  } = useAuthStore();

  // Verify token on mount
  useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getCurrentUser,
    enabled: !!accessToken && !user,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Check auth on mount
  useEffect(() => {
    if (accessToken && !user) {
      authApi.getCurrentUser()
        .then(setUser)
        .catch(() => {
          storeLogout();
          navigate('/login');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      storeLogin(data.user, data.tokens.accessToken, data.tokens.refreshToken);
      toast.success(t('auth.loginSuccess'));
      navigate('/');
    },
    onError: () => {
      toast.error(t('auth.loginError'));
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      toast.success(t('auth.logoutSuccess'));
      navigate('/login');
    },
    onError: () => {
      // Still logout locally even if API fails
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      toast.success(t('auth.passwordChanged'));
    },
    onError: () => {
      toast.error(t('errors.generic'));
    },
  });

  const login = async (credentials: LoginCredentials) => {
    await loginMutation.mutateAsync(credentials);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  const changePassword = async (data: ChangePasswordData) => {
    await changePasswordMutation.mutateAsync(data);
  };

  const hasPermission = (feature: string, action: 'canView' | 'canCreate' | 'canEdit' | 'canDelete'): boolean => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;

    const permission = user.permissions?.[feature];
    return permission?.[action] ?? false;
  };

  const isAdmin = user?.role === 'ADMIN';

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading: isLoading || loginMutation.isPending,
    login,
    logout,
    changePassword,
    hasPermission,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
