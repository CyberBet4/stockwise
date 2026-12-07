import React, { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import { X } from './icons'
import { cn } from '../../lib/utils'
import { Button, IconButton } from './Button'

type Width = 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const widths: Record<Width, string> = {
  sm: 'max-w-[384px]',
  md: 'max-w-[512px]',
  lg: 'max-w-[560px]',
  xl: 'max-w-[720px]',
  '2xl': 'max-w-[980px]',
}

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
  width?: Width
  bodyClassName?: string
  dirty?: boolean
  closeLabel?: string
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 'md',
  bodyClassName,
  dirty = false,
  closeLabel = 'Close dialog',
}: ModalProps) {
  const titleId = useId()
  const [confirmDiscard, setConfirmDiscard] = React.useState(false)

  useEffect(() => {
    if (!open) {
      setConfirmDiscard(false)
      return
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (confirmDiscard) {
        setConfirmDiscard(false)
      } else {
        if (dirty) setConfirmDiscard(true)
        else onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, dirty, onClose, confirmDiscard])

  if (!open) return null

  const requestClose = () => {
    if (dirty) setConfirmDiscard(true)
    else onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      aria-labelledby={titleId}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="animate-overlay absolute inset-0 bg-[#0F172A]/45"
        onClick={requestClose}
        aria-hidden
      />
      <div
        className={cn(
          'animate-dialog relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[16px] border border-[#D3DCE8] bg-white shadow-overlay',
          widths[width],
        )}
      >
        <div className="flex min-h-[61px] shrink-0 items-center justify-between border-b border-[#E2E2E9] bg-[#FBFBFB] px-4 py-3">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="truncate text-[16px] font-medium leading-[1.3] text-[#0F172A]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#686868]">{subtitle}</p>
            ) : null}
          </div>
          <IconButton label={closeLabel} size="sm" onClick={requestClose} className="ml-3">
            <X size={20} strokeWidth={1.8} />
          </IconButton>
        </div>

        <div className={cn('sw-scroll min-h-0 flex-1 overflow-y-auto p-4', bodyClassName)}>
          {children}
        </div>

        {footer ? (
          <div className="flex shrink-0 items-center gap-3 border-t border-[#E2E2E9] bg-[#FBFBFB] p-4">
            {footer}
          </div>
        ) : null}
      </div>

      {confirmDiscard ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
          <div
            className="animate-overlay absolute inset-0 bg-[#0F172A]/35"
            onClick={() => setConfirmDiscard(false)}
            aria-hidden
          />
          <div className="animate-dialog relative w-full max-w-[384px] overflow-hidden rounded-[16px] bg-white shadow-confirm">
            <div className="px-4 pb-5 pt-6 text-center">
              <h3 className="text-[16px] font-semibold text-[#0F172A]">Discard changes?</h3>
              <p className="mx-auto mt-2 max-w-[300px] text-[13px] leading-[1.55] text-[#686868]">
                You have unsaved changes. If you close now, those changes will be lost.
              </p>
            </div>
            <div className="flex gap-3 border-t border-[#EFEFF3] p-4">
              <Button
                variant="secondary"
                size="default"
                className="flex-1"
                onClick={() => setConfirmDiscard(false)}
              >
                Keep Editing
              </Button>
              <Button
                variant="destructive"
                size="default"
                className="flex-1"
                onClick={() => {
                  setConfirmDiscard(false)
                  onClose()
                }}
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>,
    document.body,
  )
}
