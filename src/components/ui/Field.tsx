import React from 'react'
import { AlertCircle, ChevronDown, Search, X } from './icons'
import { cn } from '../../lib/utils'

interface FormFieldProps {
  label: string
  htmlFor?: string
  optional?: boolean
  helper?: string
  error?: string
  children: React.ReactNode
  className?: string
}

export function FormField({
  label,
  htmlFor,
  optional,
  helper,
  error,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="font-label text-[12px] font-semibold leading-[18px] text-[#3D4F5B]"
      >
        {label}
        {optional ? (
          <span className="ml-1 font-sans text-[11px] font-medium text-[#989898]">(optional)</span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p className="flex items-start gap-1 text-[11px] font-medium leading-[1.4] text-[#DC2626]">
          <AlertCircle size={12} className="mt-[1px] shrink-0" />
          {error}
        </p>
      ) : helper ? (
        <p className="text-[11px] leading-[1.45] text-[#686868]">{helper}</p>
      ) : null}
    </div>
  )
}

const fieldBase =
  'w-full border bg-white font-medium text-[#1E1E1E] shadow-input transition-colors placeholder:text-[#B9B9B9] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#4B4B4B]'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
  compact?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ invalid, compact, className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        fieldBase,
        compact
          ? 'h-10 rounded-[12px] border-[#E5E7EB] px-3 text-[12px]'
          : 'h-[46px] rounded-[14px] border-[#D0D2D6] px-[14px] text-[13px]',
        invalid
          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/10'
          : 'focus:border-[#097031] focus:ring-2 focus:ring-[#086B2E]/15',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
  compact?: boolean
  placeholder?: string
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ invalid, compact, className, children, placeholder, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          fieldBase,
          'cursor-pointer appearance-none pr-9',
          compact
            ? 'h-10 rounded-[12px] border-[#E5E7EB] px-3 text-[12px]'
            : 'h-[46px] rounded-[14px] border-[#D0D2D6] px-[14px] text-[13px]',
          invalid
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/10'
            : 'focus:border-[#097031] focus:ring-2 focus:ring-[#086B2E]/15',
          className,
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
      <ChevronDown
        size={compact ? 14 : 16}
        strokeWidth={1.8}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#686868]"
      />
    </div>
  ),
)
Select.displayName = 'Select'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ invalid, className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        fieldBase,
        'min-h-[96px] resize-y rounded-[14px] border-[#D0D2D6] px-[14px] py-3 text-[13px] leading-[1.55]',
        invalid
          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/10'
          : 'focus:border-[#097031] focus:ring-2 focus:ring-[#086B2E]/15',
        className,
      )}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  ariaLabel?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className,
  ariaLabel = 'Search',
}: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search
        size={16}
        strokeWidth={1.8}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#989898]"
      />
      <input
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-white pl-9 pr-9 text-[12px] font-medium text-[#1E1E1E] shadow-input placeholder:text-[#B9B9B9] focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/12"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#989898] hover:bg-[#F3F4F6] hover:text-[#4B4B4B]"
        >
          <X size={13} />
        </button>
      ) : null}
    </div>
  )
}

interface FilterSelectProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder: string
  ariaLabel: string
  className?: string
}

export function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  className,
}: FilterSelectProps) {
  return (
    <div className={cn('relative', className)}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full cursor-pointer appearance-none rounded-[12px] border border-[#E5E7EB] bg-white pl-3 pr-8 text-[12px] font-medium text-[#4B4B4B] shadow-input focus:border-[#097031] focus:outline-none focus:ring-2 focus:ring-[#086B2E]/12"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.8}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#989898]"
      />
    </div>
  )
}

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode
  description?: string
}

export function Checkbox({ label, description, className, ...props }: CheckboxProps) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5', className)}>
      <input
        type="checkbox"
        className="mt-[2px] h-[15px] w-[15px] shrink-0 cursor-pointer rounded-[4px] border-[#D0D2D6] accent-[#166534]"
        {...props}
      />
      {label || description ? (
        <span className="min-w-0">
          {label ? (
            <span className="block text-[12px] font-medium leading-[1.35] text-[#1E1E1E]">
              {label}
            </span>
          ) : null}
          {description ? (
            <span className="mt-0.5 block text-[11px] leading-[1.45] text-[#686868]">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  )
}

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  hideLabel?: boolean
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  hideLabel = false,
}: ToggleProps) {
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#097031] disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-[#166534]' : 'bg-[#E5E7EB]',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-transform',
          checked ? 'translate-x-[18px]' : 'translate-x-0.5',
        )}
      />
    </button>
  )

  if (!label || hideLabel) return control

  return (
    <div className="flex items-start justify-between gap-6">
      <div className="min-w-0">
        <p className="text-[13px] font-medium leading-[1.4] text-[#1E1E1E]">{label}</p>
        {description ? (
          <p className="mt-0.5 text-[12px] leading-[1.5] text-[#686868]">{description}</p>
        ) : null}
      </div>
      {control}
    </div>
  )
}
