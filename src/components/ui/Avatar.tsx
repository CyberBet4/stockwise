import { cn, initials } from '../../lib/utils'

interface AvatarProps {
  firstName: string
  lastName: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-9 w-9 text-[12px]',
  lg: 'h-12 w-12 text-[15px]',
  xl: 'h-14 w-14 text-[17px]',
}

export function Avatar({ firstName, lastName, size = 'md', className }: AvatarProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[#E8F0EB] font-semibold tracking-[0.02em] text-[#145C2F]',
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {initials(firstName, lastName)}
    </span>
  )
}
