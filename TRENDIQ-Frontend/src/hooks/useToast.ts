export type ToastType = 'success' | 'error' | 'info'

export interface ToastPayload {
  message: string
  type?: ToastType
}

export function showToast(message: string, type: ToastType = 'success') {
  window.dispatchEvent(
    new CustomEvent<ToastPayload>('app:toast', { detail: { message, type } })
  )
}
