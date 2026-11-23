export type ToastType = 'turquoise' | 'coral' | 'sunny' | 'lime'

export interface ToastItem {
  id: string
  title: string
  message: string
  type: ToastType
}

const toasts = ref<ToastItem[]>([])

export function useToast() {
  function showToast(title: string, message: string, type: ToastType = 'turquoise', durationMs = 4000) {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
    const toast: ToastItem = { id, title, message, type }
    toasts.value.push(toast)

    if (durationMs > 0) {
      setTimeout(() => {
        removeToast(id)
      }, durationMs)
    }

    return id
  }

  function removeToast(id: string) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }

  return {
    toasts: readonly(toasts),
    showToast,
    removeToast
  }
}
