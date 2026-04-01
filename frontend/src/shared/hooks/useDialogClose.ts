import { useCallback } from 'react';
import { UseFormReset, FieldValues } from 'react-hook-form';

interface UseDialogCloseOptions<T extends FieldValues> {
  onClose: (open: boolean) => void;
  formReset?: UseFormReset<T>;
  onResetCallback?: () => void;
}

/**
 * Hook to properly handle dialog closing with form reset and state cleanup
 * Ensures dialogs close properly when Cancel or X button is clicked
 */
export function useDialogClose<T extends FieldValues>({
  onClose,
  formReset,
  onResetCallback,
}: UseDialogCloseOptions<T>) {

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      // Closing dialog - reset form and state
      if (formReset) {
        formReset();
      }

      if (onResetCallback) {
        onResetCallback();
      }
    }

    // CRITICAL: Always call onClose with the new open state
    // This updates the state IMMEDIATELY so Dialog can close
    onClose(open);
  }, [onClose, formReset, onResetCallback]);

  const handleClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  return {
    handleClose,
    handleOpenChange,
  };
}
