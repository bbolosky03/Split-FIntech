"use client"

import { useState, useEffect, createContext, useContext, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { CheckCircle, AlertCircle, XCircle, Info, X } from "lucide-react"

export interface ToastProps {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message?: string
  duration?: number
  onClose?: () => void
}

interface ToastContextType {
  toasts: ToastProps[]
  addToast: (toast: Omit<ToastProps, "id">) => void
  removeToast: (id: string) => void
  clearToasts: () => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

interface ToastProviderProps {
  children: ReactNode
}

export const ToastProvider = ({ children }: ToastProviderProps) => {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const addToast = (toast: Omit<ToastProps, "id">) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast: ToastProps = {
      id,
      duration: 5000,
      ...toast
    }
    
    setToasts(prev => [...prev, newToast])

    // Auto-remove after duration
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, newToast.duration)
    }
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  const clearToasts = () => {
    setToasts([])
  }

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  )
}

interface ToastContainerProps {
  toasts: ToastProps[]
  removeToast: (id: string) => void
}

const ToastContainer = ({ toasts, removeToast }: ToastContainerProps) => {
  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

interface ToastComponentProps {
  toast: ToastProps
  onClose: () => void
}

const Toast = ({ toast, onClose }: ToastComponentProps) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300) // Wait for exit animation
  }

  const getToastStyles = () => {
    const baseStyles = "flex items-start space-x-3 p-4 rounded-lg shadow-lg border transition-all duration-300 transform"
    
    const typeStyles = {
      success: "bg-success/20 border-success/30 text-success",
      error: "bg-danger/20 border-danger/30 text-danger",
      warning: "bg-warn/20 border-warn/30 text-warn",
      info: "bg-brand-500/20 border-brand-500/30 text-brand-500"
    }

    const animationStyles = isVisible 
      ? "translate-x-0 opacity-100" 
      : "translate-x-full opacity-0"

    return cn(baseStyles, typeStyles[toast.type], animationStyles)
  }

  const getIcon = () => {
    const iconClasses = "w-5 h-5 flex-shrink-0"
    
    switch (toast.type) {
      case "success":
        return <CheckCircle className={iconClasses} />
      case "error":
        return <XCircle className={iconClasses} />
      case "warning":
        return <AlertCircle className={iconClasses} />
      case "info":
        return <Info className={iconClasses} />
      default:
        return <Info className={iconClasses} />
    }
  }

  return (
    <div className={getToastStyles()}>
      {getIcon()}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{toast.title}</p>
        {toast.message && (
          <p className="text-sm opacity-90 mt-1">{toast.message}</p>
        )}
      </div>
      <button
        onClick={handleClose}
        className="flex-shrink-0 p-1 rounded-full hover:bg-black/10 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

// Convenience functions for different toast types
export const toast = {
  success: (title: string, message?: string) => {
    // This will be used with the context
    return { type: "success" as const, title, message }
  },
  error: (title: string, message?: string) => {
    return { type: "error" as const, title, message }
  },
  warning: (title: string, message?: string) => {
    return { type: "warning" as const, title, message }
  },
  info: (title: string, message?: string) => {
    return { type: "info" as const, title, message }
  }
}
