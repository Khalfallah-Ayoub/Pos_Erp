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
  const handleClose = useCallback(() => {
    // Reset form first
    if (formReset) {
      formReset();
    }

    // Call custom reset callback if provided
    if (onResetCallback) {
      onResetCallback();
    }

    // Then close the dialog
    onClose(false);
  }, [onClose, formReset, onResetCallback]);

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      handleClose();
    } else {
      onClose(true);
    }
  }, [onClose, handleClose]);

  return {
    handleClose,
    handleOpenChange,
  };
}
