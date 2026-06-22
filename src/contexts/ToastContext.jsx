import { createContext, useContext, useState, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';

/**
 * ToastContext — provides addToast / removeToast to the component tree.
 */
export const ToastContext = createContext(null);

/* ---- style lookup ---- */
const TOAST_STYLES = {
  success: 'bg-teal-500 text-white',
  error: 'bg-red-500 text-white',
  info: 'bg-blue-500 text-white',
};

/**
 * ToastProvider — manages an array of toast notifications with auto-dismiss.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counterRef = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      counterRef.current += 1;
      const id = `toast_${Date.now()}_${counterRef.current}`;
      setToasts((prev) => [...prev, { id, message, type }]);

      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast],
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      {/* ---- toast container ---- */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-50 flex flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`${TOAST_STYLES[toast.type] || TOAST_STYLES.info} rounded-lg shadow-lg px-4 py-3 flex items-center justify-between gap-3 min-w-[260px] max-w-sm`}
          >
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 rounded p-0.5 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-1 transition-colors"
              aria-label="Dismiss notification"
            >
              {/* X icon — inline SVG, 24×24, stroke=currentColor */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useToast — convenience hook for consuming ToastContext.
 * @returns {{ addToast: Function, removeToast: Function }}
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
