import { cn } from '@/lib/utils'
import logoImage from '@/assets/logo.png'

/**
 * Zumi brend logotipi (haqiqiy rasm).
 *
 * `ZumiMark` — monoxrom SVG — endi faqat rangli fon ustida oq belgi kerak
 * bo'lgan joylarda qoladi (landing hero va CTA). Ilova ekranlarida esa
 * shu komponent ishlatiladi.
 *
 * Bitta joydan import qilinadi: logotip almashsa, faqat shu fayl o'zgaradi.
 */
export function ZumiLogo({
  className,
  alt,
}: {
  className?: string
  /** Berilmasa — bezak deb hisoblanadi va ekran o'quvchi uni o'qimaydi */
  alt?: string
}) {
  return (
    <img
      src={logoImage}
      alt={alt ?? ''}
      aria-hidden={alt ? undefined : true}
      className={cn('object-contain', className)}
      // Logotip 256px da saqlangan — brauzer keraksiz kattalashtirmasin
      width={256}
      height={256}
      decoding="async"
    />
  )
}
