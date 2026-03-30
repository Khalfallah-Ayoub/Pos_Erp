import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Settings,
  Moon,
  Sun,
  Monitor,
  Globe,
  Palette,
  Bell,
  Shield,
  Database,
  Check,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Label } from '@/shared/components/ui/label';
import { Separator } from '@/shared/components/ui/separator';
import { useTheme } from '@/app/providers/ThemeProvider';

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme, resolvedTheme } = useTheme();

  const currentLanguage = i18n.language;

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('i18nextLng', lang);
    toast.success(t('settings.settingsSaved'));
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    toast.success(t('settings.settingsSaved'));
  };

  const themes = [
    { value: 'light', label: t('settings.light'), icon: Sun },
    { value: 'dark', label: t('settings.dark'), icon: Moon },
    { value: 'system', label: t('settings.system'), icon: Monitor },
  ];

  const languages = [
    { value: 'en', label: 'English', flag: '🇬🇧' },
    { value: 'fr', label: 'Francais', flag: '🇫🇷' },
    { value: 'ar', label: 'العربية', flag: '🇸🇦' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('settings.title')}</h1>
          <p className="text-muted-foreground">
            {t('settings.general')}
          </p>
        </div>
      </div>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            {t('settings.appearance')}
          </CardTitle>
          <CardDescription>
            {t('settings.theme')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Theme Selection */}
          <div className="space-y-4">
            <Label className="text-base">{t('settings.theme')}</Label>
            <div className="grid grid-cols-3 gap-4">
              {themes.map((themeOption) => {
                const Icon = themeOption.icon;
                const isSelected = theme === themeOption.value;
                return (
                  <Button
                    key={themeOption.value}
                    variant={isSelected ? 'default' : 'outline'}
                    className="h-auto flex-col py-4 gap-2 relative"
                    onClick={() => handleThemeChange(themeOption.value as 'light' | 'dark' | 'system')}
                  >
                    <Icon className="h-6 w-6" />
                    <span>{themeOption.label}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 absolute top-2 right-2" />
                    )}
                  </Button>
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground">
              {t('settings.theme')}: {resolvedTheme === 'dark' ? t('settings.dark') : t('settings.light')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            {t('settings.language')}
          </CardTitle>
          <CardDescription>
            {t('settings.language')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Label className="text-base">{t('settings.language')}</Label>
            <div className="grid grid-cols-3 gap-4">
              {languages.map((lang) => {
                const isSelected = currentLanguage === lang.value;
                return (
                  <Button
                    key={lang.value}
                    variant={isSelected ? 'default' : 'outline'}
                    className="h-auto py-4 flex-col gap-2 relative"
                    onClick={() => handleLanguageChange(lang.value)}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="text-sm">{lang.label}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 absolute top-2 right-2" />
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Other Settings Sections (Placeholders) */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {t('settings.notifications')}
            </CardTitle>
            <CardDescription>
              {t('settings.notifications')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm">{t('common.noData')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {t('settings.security')}
            </CardTitle>
            <CardDescription>
              {t('auth.changePassword')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Shield className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm">{t('common.noData')}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Backup Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            {t('settings.backup')}
          </CardTitle>
          <CardDescription>
            {t('settings.backup')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Database className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-sm">{t('common.noData')}</p>
            <Button variant="outline" className="mt-4" disabled>
              {t('common.export')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {t('settings.general')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version</span>
              <span className="font-mono">1.0.0</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('settings.theme')}</span>
              <span className="capitalize">{theme}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('settings.language')}</span>
              <span>{currentLanguage === 'ar' ? 'العربية' : currentLanguage === 'fr' ? 'Francais' : 'English'}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('settings.timezone')}</span>
              <span>{Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
