import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDialogClose } from '@/shared/hooks/useDialogClose';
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
  Keyboard,
  RotateCcw,
  Edit,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Label } from '@/shared/components/ui/label';
import { Separator } from '@/shared/components/ui/separator';
import { Switch } from '@/shared/components/ui/switch';
import { Badge } from '@/shared/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useTheme } from '@/app/providers/ThemeProvider';
import {
  useShortcuts,
  AVAILABLE_KEYS,
  formatShortcutKey,
  ShortcutAction,
} from '@/shared/hooks/useKeyboardShortcuts';

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { shortcuts, updateShortcut, toggleShortcut, resetToDefaults } = useShortcuts();

  const [editingShortcut, setEditingShortcut] = useState<ShortcutAction | null>(null);
  const [newKey, setNewKey] = useState('');
  const [showEditDialog, setShowEditDialog] = useState(false);

  // Dialog hook
  const { handleOpenChange: handleShortcutDialogChange, handleClose: handleShortcutDialogClose } = useDialogClose({
    onClose: setShowEditDialog,
    onResetCallback: () => {
      setEditingShortcut(null);
      setNewKey('');
    },
  });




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
    { value: 'fr', label: 'Français', flag: '🇫🇷' },
    { value: 'ar', label: 'العربية', flag: '🇸🇦' },
  ];

  const getCurrentLanguageLabel = () => {
    const lang = languages.find((l) => l.value === currentLanguage);
    return lang ? `${lang.flag} ${lang.label}` : 'English';
  };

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
                      <Check className="h-4 w-4 absolute top-2 end-2" />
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
            <Select value={currentLanguage} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue>
                  {getCurrentLanguageLabel()}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    <span className="flex items-center gap-2">
                      <span className="text-lg">{lang.flag}</span>
                      <span>{lang.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Keyboard className="h-5 w-5" />
                {t('settings.keyboardShortcuts')}
              </CardTitle>
              <CardDescription>
                {t('settings.keyboardShortcutsDesc')}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => {
              resetToDefaults();
              toast.success(t('settings.shortcutsReset'));
            }}>
              <RotateCcw className="h-4 w-4 me-2" />
              {t('settings.resetDefaults')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Group shortcuts by category */}
          {(['sales', 'payment', 'search', 'tabs', 'general'] as const).map((category) => {
            const categoryShortcuts = Object.values(shortcuts).filter(
              (s) => s.category === category
            );
            if (categoryShortcuts.length === 0) return null;

            return (
              <div key={category} className="space-y-3">
                <h4 className="font-semibold text-sm text-primary capitalize">
                  {t(`pos.shortcuts.${category}`)}
                </h4>
                <div className="space-y-2">
                  {categoryShortcuts.map((shortcut) => (
                    <div
                      key={shortcut.id}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={shortcut.enabled}
                          onCheckedChange={(checked) => toggleShortcut(shortcut.id, checked)}
                        />
                        <div>
                          <p className="text-sm font-medium">{t(shortcut.name)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={shortcut.enabled ? 'default' : 'secondary'}>
                          <kbd className="font-mono text-xs">
                            {formatShortcutKey(shortcut.key)}
                          </kbd>
                        </Badge>
                        {shortcut.key !== shortcut.defaultKey && (
                          <Badge variant="outline" className="text-xs">
                            {t('settings.modified')}
                          </Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingShortcut(shortcut);
                            setNewKey(shortcut.key);
                            setShowEditDialog(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Edit Shortcut Dialog */}
      <Dialog open={showEditDialog} onOpenChange={handleShortcutDialogChange}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('settings.editShortcut')}</DialogTitle>
          </DialogHeader>

          {editingShortcut && (
            <div className="space-y-4">
              <div>
                <Label>{t('settings.action')}</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {t(editingShortcut.name)}
                </p>
              </div>

              <div className="space-y-2">
                <Label>{t('settings.shortcutKey')}</Label>
                <Select value={newKey} onValueChange={setNewKey}>
                  <SelectTrigger>
                    <SelectValue>
                      <kbd className="font-mono">{formatShortcutKey(newKey)}</kbd>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {AVAILABLE_KEYS.map((key) => {
                      const isUsed = Object.values(shortcuts).some(
                        (s) => s.key === key && s.id !== editingShortcut.id
                      );
                      return (
                        <SelectItem
                          key={key}
                          value={key}
                          disabled={isUsed}
                        >
                          <span className="flex items-center gap-2">
                            <kbd className="font-mono text-xs">{formatShortcutKey(key)}</kbd>
                            {isUsed && (
                              <span className="text-xs text-muted-foreground">
                                ({t('settings.inUse')})
                              </span>
                            )}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{t('settings.default')}:</span>
                <kbd className="font-mono bg-muted px-2 py-1 rounded text-xs">
                  {formatShortcutKey(editingShortcut.defaultKey)}
                </kbd>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              if (editingShortcut) {
                updateShortcut(editingShortcut.id, editingShortcut.defaultKey);
              }
              handleShortcutDialogClose();
            }}>
              {t('settings.resetToDefault')}
            </Button>
            <Button onClick={() => {
              if (editingShortcut && newKey) {
                updateShortcut(editingShortcut.id, newKey);
                toast.success(t('settings.shortcutUpdated'));
              }
              handleShortcutDialogClose();
            }}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              <span>{getCurrentLanguageLabel()}</span>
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
