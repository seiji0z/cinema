import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/cn.js";

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle2 className="w-5 h-5 text-success shrink-0" />,
  error: <AlertCircle className="w-5 h-5 text-danger shrink-0" />,
  info: <Info className="w-5 h-5 text-accent shrink-0" />,
};

const BORDERS = {
  success: "border-success/40",
  error: "border-danger/40",
  info: "border-accent/40",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, variant = "info", duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const newToast = { id, title, message, variant };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast container: bottom-center */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2.5 pointer-events-none w-full max-w-md px-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-center justify-between gap-3 w-full p-4 rounded-control border bg-surface text-fg shadow-xl backdrop-blur-md",
              "animate-in fade-in slide-in-from-bottom-2 duration-200",
              BORDERS[toast.variant] || BORDERS.info
            )}
          >
            <div className="flex items-start gap-3">
              {ICONS[toast.variant] || ICONS.info}
              <div className="flex flex-col">
                {toast.title && <span className="text-sm font-semibold text-fg">{toast.title}</span>}
                <span className="text-xs text-fg-muted">{toast.message || toast.title}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-fg-subtle hover:text-fg p-1 rounded-control transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return {
    toast: (opts) => context.addToast(typeof opts === "string" ? { message: opts } : opts),
    success: (message, title) => context.addToast({ message, title, variant: "success" }),
    error: (message, title) => context.addToast({ message, title, variant: "error" }),
    info: (message, title) => context.addToast({ message, title, variant: "info" }),
    dismiss: context.removeToast,
  };
}

export default ToastProvider;
