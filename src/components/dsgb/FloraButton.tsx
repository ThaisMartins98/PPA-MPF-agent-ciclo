import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'neutral'
type Size = 'sm' | 'md'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  children: ReactNode
}

/** FloraButton — API reduzida compatível com DSGB. */
export function FloraButton({
  variant = 'neutral',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: Props) {
  return (
    <button
      type={type}
      data-flora="button"
      data-variant={variant}
      data-size={size}
      className={`flora-button flora-button--${variant} flora-button--${size} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  )
}