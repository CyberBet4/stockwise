import React from 'react'
import { cn } from '../../lib/utils'
import {
  NIGERIA_DIAL_CODE,
  formatNationalNumber,
  nationalDigits,
  toPhoneValue,
} from '../../lib/phone'

export function NigeriaFlag({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 21"
      aria-hidden="true"
      className={cn(
        'h-[14px] w-[20px] shrink-0 overflow-hidden rounded-[2px] outline outline-[0.5px] outline-black/10',
        className,
      )}
    >
      <rect width="10" height="21" fill="#008751" />
      <rect x="10" width="10" height="21" fill="#FFFFFF" />
      <rect x="20" width="10" height="21" fill="#008751" />
    </svg>
  )
}

interface PhoneNumberInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
}

export function PhoneNumberInput({
  id,
  value,
  onChange,
  placeholder = '803 000 0000',
  invalid,
  disabled,
}: PhoneNumberInputProps) {
  const digits = nationalDigits(value)

  return (
    <div
      className={cn(
        'flex h-[46px] w-full items-center overflow-hidden rounded-[14px] border bg-white shadow-input transition-colors',
        disabled && 'cursor-not-allowed bg-[#F5F5F7]',
        invalid
          ? 'border-[#DC2626] focus-within:border-[#DC2626] focus-within:ring-2 focus-within:ring-[#DC2626]/10'
          : 'border-[#D0D2D6] focus-within:border-[#097031] focus-within:ring-2 focus-within:ring-[#086B2E]/15',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex h-full shrink-0 items-center gap-2 border-r border-[#E5E7EB] bg-[#FBFBFB] pl-3 pr-2.5',
          disabled && 'bg-[#F5F5F7]',
        )}
      >
        <NigeriaFlag />
        <span className="text-[13px] font-semibold text-[#3D4F5B]">
          {NIGERIA_DIAL_CODE}
        </span>
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={formatNationalNumber(digits)}
        onChange={(event) => onChange(toPhoneValue(event.target.value))}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-[13px] font-medium text-[#1E1E1E] placeholder:text-[#B9B9B9] focus:outline-none disabled:cursor-not-allowed disabled:text-[#4B4B4B]"
      />
    </div>
  )
}
