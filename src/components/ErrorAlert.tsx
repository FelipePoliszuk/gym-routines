import { AlertIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";

interface ErrorAlertProps {
  title: string;
  message: string;
  /** Without it there is no retry button. */
  onRetry?: () => void;
}

export default function ErrorAlert({ title, message, onRetry }: ErrorAlertProps) {
  const { t } = useLanguage();

  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex gap-3">
        <AlertIcon className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
        <div>
          <p className="font-semibold text-red-900 dark:text-red-100">{title}</p>
          <p className="mt-1 text-sm text-red-800 dark:text-red-200">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-900 shadow-xs ring-1 ring-red-200 transition ring-inset hover:bg-red-100 dark:bg-red-900/50 dark:text-red-50 dark:ring-red-800 dark:hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          {t.errors.retry}
        </button>
      )}
    </div>
  );
}
