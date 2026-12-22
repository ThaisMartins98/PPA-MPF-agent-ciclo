import { Link, type LinkProps } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'neutral' | 'ghost'
type Size = 'sm' | 'md'

type Props = LinkProps & {
  variant?: Variant
  size?: Size
}

/** Link com aparência FloraButton (navegação sem perder padrão DSGB). */
export function FloraButtonLink({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...props
}: Props) {
  return (
    <Link
      data-flora="button"
      className={`flora-button flora-button--${variant} flora-button--${size} ${className}`.trim()}
      {...props}
    />
  )
}