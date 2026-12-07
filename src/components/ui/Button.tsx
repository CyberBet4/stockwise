import React from 'react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'destructive' | 'ghost' | 'outline'
type Size = 'default' | 'compact' | 'small' | 'table'

const variants: Record<Variant, string> = {
  primary:
    'border border-[#145C2F] bg-[#166534] text-white shadow-btn-primary hover:bg-[#145C2F] active:bg-[#0F4A26]',
  secondary:
    'border border-[#ECECF0] bg-white text-[#686868] shadow-btn hover:border-[#DCDCE3] hover:text-[#4B4B4B]',
  destructive:
    'border border-[#C81E1E] bg-[#DC2626] text-white shadow-btn hover:bg-[#C81E1E]',
  ghost: 'bg-transparent text-[#686868] hover:bg-[#F5F5F5] hover:text-[#1E1E1E]',
  outline:
    'border border-[#E5E7EB] bg-white text-[#4B4B4B] hover:border-[#D0D2D6] hover:bg-[#FAFAFA]',
}

const sizes: Record<Size, string> = {
  default: 'h-[39px] px-4 text-[15px] gap-2 rounded-[12px]',
  compact: 'h-[36px] px-4 text-[12px] gap-2 rounded-[12px]',
  small: 'h-[32px] px-3 text-[12px] gap-1.5 rounded-[10px]',
  table: 'h-[27px] px-[9px] text-[12px] gap-1 rounded-[12px]',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  fullWidth?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'default',
      icon,
      iconRight,
      fullWidth,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'focus-ring inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  ),
)
Button.displayName = 'Button'

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ghost' | 'secondary'
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, size = 'md', variant = 'ghost', className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'focus-ring inline-flex shrink-0 items-center justify-center rounded-[10px] transition-colors',
        variant === 'ghost'
          ? 'text-[#686868] hover:bg-[#F3F4F6] hover:text-[#1E1E1E]'
          : 'border border-[#E5E7EB] bg-white text-[#686868] hover:bg-[#FAFAFA]',
        size === 'sm' && 'h-7 w-7',
        size === 'md' && 'h-8 w-8',
        size === 'lg' && 'h-9 w-9',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
)
IconButton.displayName = 'IconButton'
