import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
  Send,
  UserCheck,
  UserX,
  X,
} from './icons'
import { cn } from '../../lib/utils'
import { Button, IconButton } from './Button'

type Tone = 'danger' | 'warning' | 'success' | 'info'
type IconName = 'alert' | 'check' | 'info' | 'reset' | 'send' | 'user-check' | 'user-x'

const toneStyles: Record<Tone, string> = {
  danger: 'bg-[#FFE2E2] text-[#DC2626]',
  warning: 'bg-[#FFF0D1] text-[#B45309]',
  success: 'bg-[#E8F0EB] text-[#166534]',
  info: 'bg-[#EFF6FF] text-[#1D4ED8]',
}

function ToneIcon({ icon, tone }: { icon: IconName; tone: Tone }) {
  const size = 22
  if (icon === 'reset') return <RotateCcw size={size} strokeWidth={1.9} />
  if (icon === 'send') return <Send size={size} strokeWidth={1.9} />
  if (icon === 'user-check') return <UserCheck size={size} strokeWidth={1.9} />
  if (icon === 'user-x') return <UserX size={size} strokeWidth={1.9} />
  if (icon === 'check') return <CheckCircle2 size={size} strokeWidth={1.9} />
  if (icon === 'info') return <Info size={size} strokeWidth={1.9} />
  if (tone === 'info') return <Info size={size} strokeWidth={1.9} />
  return <AlertTriangle size={size} strokeWidth={1.9} />
}

interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  tone?: Tone
  icon?: IconName
  confirmVariant?: 'primary' | 'destructive'
  disabled?: boolean
  children?: React.ReactNode
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'danger',
  icon,
  confirmVariant,
  disabled = false,
  children,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const resolvedIcon: IconName = icon ?? (tone === 'success' ? 'check' : 'alert')
  const variant = confirmVariant ?? (tone === 'danger' ? 'destructive' : 'primary')

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6" role="dialog" aria-modal="true">
      <div className="animate-overlay absolute inset-0 bg-[#0F172A]/45" onClick={onClose} aria-hidden />
      <div className="animate-dialog relative w-full max-w-[384px] overflow-hidden rounded-[16px] bg-white shadow-confirm">
        <IconButton
          label="Close dialog"
          size="sm"
          onClick={onClose}
          className="absolute right-2.5 top-2.5 z-10"
        >
          <X size={18} strokeWidth={1.8} />
        </IconButton>

        <div className="flex flex-col items-center px-4 pb-5 pt-6 text-center">
          <div
            className={cn(
              'mb-3 flex h-12 w-12 items-center justify-center rounded-[14px]',
              toneStyles[tone],
            )}
          >
            <ToneIcon icon={resolvedIcon} tone={tone} />
          </div>
          <h2 className="text-[16px] font-semibold leading-[1.3] text-[#0F172A]">{title}</h2>
          <p className="mt-2 max-w-[336px] text-[13px] leading-[1.55] text-[#686868]">{message}</p>
          {children}
        </div>

        <div className="flex gap-3 border-t border-[#EFEFF3] p-4">
          <Button variant="secondary" size="default" className="flex-1" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            size="default"
            className="flex-1"
            disabled={disabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
