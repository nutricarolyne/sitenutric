import type { ComponentProps } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'lime' | 'danger'
type Size = 'md' | 'sm'

const variants: Record<Variant, string> = {
  primary: 'bg-fill text-white hover:bg-fill-hover',
  secondary: 'bg-surface text-ink ring-1 ring-line ring-inset hover:bg-brand-50',
  ghost: 'text-muted hover:bg-neutral-soft hover:text-ink',
  lime: 'bg-lime text-fill hover:bg-white',
  // Texto na cor do fundo da página: claro no tema claro, escuro no escuro, sempre legível sobre o vermelho.
  danger: 'bg-danger text-surface hover:opacity-90',
}

const sizes: Record<Size, string> = {
  md: 'h-11 rounded-xl px-5 text-sm',
  sm: 'h-9 rounded-lg px-3 text-xs',
}

/** Também serve para estilizar um `<Link>` como botão. */
export function buttonClass(variant: Variant = 'primary', size: Size = 'md') {
  return `inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 ${variants[variant]} ${sizes[size]}`
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant, size)} ${className}`} {...props} />
}
