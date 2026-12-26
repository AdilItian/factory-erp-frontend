import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

/** The success and error messages for one action, as mutation options. */
export function toastResult({ success, error, onDone }) {
  return {
    onSuccess: (data, variables) => {
      toast.success(typeof success === 'function' ? success(data, variables) : success);
      onDone?.(data, variables);
    },
    onError: (problem) => {
      toast.error(getApiErrorMessage(problem, error));
    }
  };
}
