import { cn } from '@/lib/utils'

/**
 * Rasm uchun yagona kirish nuqtasi.
 *
 * Har bir rasm ikki o'lchamda tayyorlangan (`npm run images`):
 *   foo.webp     — 960px gacha
 *   foo@2x.webp  — 1600px gacha (retina va desktop)
 *
 * Brauzer `srcSet` orqali qaysi biri kerakligini o'zi tanlaydi — mobil
 * qurilma katta faylni yuklab o'tirmaydi.
 */
export function AppImage({
  src,
  src2x,
  alt,
  className,
  eager = false,
  width,
  height,
}: {
  src: string
  src2x: string
  alt: string
  className?: string
  /** Ekranning yuqori qismidagi rasm — kechiktirmasdan yuklanadi */
  eager?: boolean
  width?: number
  height?: number
}) {
  return (
    <img
      src={src}
      srcSet={`${src} 1x, ${src2x} 2x`}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      fetchPriority={eager ? 'high' : 'auto'}
      className={cn('block', className)}
    />
  )
}
