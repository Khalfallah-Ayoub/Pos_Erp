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
 *
 * CRITICAL: onClose is called IMMEDIATELY, not after cleanup
 * This ensures React state updates synchronously so Dialog can close
 */
export function useDialogClose<T extends FieldValues>({
  onClose,
  formReset,
  onResetCallback,
}: UseDialogCloseOptions<T>) {

  const handleOpenChange = useCallback((open: boolean) => {
    // CRITICAL FIX: Call onClose FIRST (synchronous state update)
    // Send the state update immediately so Dialog can reflect the change
    onClose(open);

    // THEN do cleanup (doesn't block UI updates)
    if (!open) {
      if (formReset) {
        formReset();
      }
      if (onResetCallback) {
        onResetCallback();
      }
    }
  }, [onClose, formReset, onResetCallback]);

  const handleClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  return {
    handleClose,
    handleOpenChange,
  };
}
