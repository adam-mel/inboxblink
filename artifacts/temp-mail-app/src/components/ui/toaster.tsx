import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast';
import { useToast } from '@/hooks/use-toast';

export function Toaster({
  label,
  closeLabel,
}: {
  label?: string;
  closeLabel?: string;
} = {}) {
  const { toasts } = useToast();

  return (
    <ToastProvider label={label}>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose aria-label={closeLabel} />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
