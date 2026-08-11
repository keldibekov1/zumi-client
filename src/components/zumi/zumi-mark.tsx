import { cn } from '@/lib/utils'

/**
 * Zumi belgisi — inline SVG.
 *
 * Emoji ishlatilmaydi: u har platformada boshqacha ko'rinadi, rangini
 * boshqarib bo'lmaydi va brend belgisi bo'la olmaydi. SVG esa mavzu
 * ranglarini oladi va istalgan o'lchamda tiniq qoladi.
 */
export function ZumiMark({
  className,
  awake = true,
}: {
  className?: string
  /** Uxlayotgan holat — ko'zlar yopiq (kutish/bo'sh holatlar uchun) */
  awake?: boolean
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Zumi"
      className={cn('size-10', className)}
    >
      {/* Antenna */}
      <line
        x1="32"
        y1="6"
        x2="32"
        y2="14"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="32" cy="5" r="3.5" fill="currentColor" />

      {/* Quloqlar */}
      <rect
        x="2"
        y="26"
        width="8"
        height="14"
        rx="4"
        fill="currentColor"
        opacity="0.45"
      />
      <rect
        x="54"
        y="26"
        width="8"
        height="14"
        rx="4"
        fill="currentColor"
        opacity="0.45"
      />

      {/* Bosh */}
      <rect
        x="8"
        y="14"
        width="48"
        height="40"
        rx="16"
        fill="currentColor"
        opacity="0.16"
      />
      <rect
        x="8"
        y="14"
        width="48"
        height="40"
        rx="16"
        stroke="currentColor"
        strokeWidth="3"
      />

      {/* Ko'zlar */}
      {awake ? (
        <>
          <circle cx="23" cy="32" r="4.5" fill="currentColor" />
          <circle cx="41" cy="32" r="4.5" fill="currentColor" />
        </>
      ) : (
        <>
          <path
            d="M18.5 32c1.6 2.6 7.4 2.6 9 0"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M36.5 32c1.6 2.6 7.4 2.6 9 0"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Tabassum */}
      <path
        d="M24 42c2.6 3.2 13.4 3.2 16 0"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
