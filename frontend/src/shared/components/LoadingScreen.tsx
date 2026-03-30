import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

export function LoadingScreen() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground text-lg">{t('common.loading')}</p>
      </div>
    </div>
  );
}
