import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext({})

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, duration)
    }
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((message) => addToast(message, 'info'), [addToast])
  toast.success = useCallback((message) => addToast(message, 'success'), [addToast])
  toast.error = useCallback((message) => addToast(message, 'error', 6000), [addToast])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            data-toast
            onClick={() => removeToast(t.id)}
            className={`pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-sm font-medium cursor-pointer transition-all animate-slide-up ${
              t.type === 'error'
                ? 'bg-primary-600 text-white border-primary-700'
                : t.type === 'success'
                  ? 'bg-secondary-900 text-secondary-50 border-secondary-700'
                  : 'bg-secondary-800 text-secondary-50 border-secondary-600'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
