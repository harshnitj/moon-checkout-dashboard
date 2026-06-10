import { MOON_BRAND_NAME, MOON_LOGO_SRC } from '../../constants/brand'

export default function MoonLogo({ className = '', alt = MOON_BRAND_NAME }) {
  return (
    <img
      src={MOON_LOGO_SRC}
      alt={alt}
      className={className ? `moon-logo ${className}` : 'moon-logo'}
    />
  )
}
