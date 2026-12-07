import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from '../ui/icons'
import { cn } from '../../lib/utils'

type ToastTone = 'success' | 'error' | 'info'

interface ToastInput {
  title: string
  message?: string
  tone?: ToastTone
}

interface ToastItem extends ToastInput {
  id: number
}

interface ToastContextValue {
  toast: (input: ToastInput) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toneStyles: Record<ToastTone, string> = {
  success: 'bg-[#E8F6ED] text-[#008236]',
  error: 'bg-[#FEE2E2] text-[#B91C1C]',
  info: 'bg-[#DBEAFE] text-[#1D4ED8]',
}

function ToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') return <CheckCircle2 size={17} strokeWidth={2} />
  if (tone === 'error') return <AlertCircle size={17} strokeWidth={2} />
  return <Info size={17} strokeWidth={2} />
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const idRef = useRef(0)
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id))
    if (timers.current[id]) {
      clearTimeout(timers.current[id])
      delete timers.current[id]
    }
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      idRef.current += 1
      const id = idRef.current
      setToasts((current) => [...current.slice(-3), { ...input, id }])
      timers.current[id] = setTimeout(() => remove(id), 4800)
    },
    [remove],
  )

  useEffect(
    () => () => {
      Object.values(timers.current).forEach(clearTimeout)
    },
    [],
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[360px] flex-col gap-2">
        {toasts.map((item) => {
          const tone = item.tone ?? 'success'
          return (
            <div
              key={item.id}
              className="animate-toast pointer-events-auto flex items-start gap-3 rounded-[12px] border border-[#E5E7EB] bg-white p-3.5 shadow-toast"
              role="status"
            >
              <span
                className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                  toneStyles[tone],
                )}
              >
                <ToneIcon tone={tone} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold leading-[1.4] text-[#1E1E1E]">
                  {item.title}
                </p>
                {item.message ? (
                  <p className="mt-0.5 text-[11.5px] leading-[1.5] text-[#686868]">
                    {item.message}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => remove(item.id)}
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#989898] hover:bg-[#F3F4F6] hover:text-[#4B4B4B]"
              >
                <X size={13} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
