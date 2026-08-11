import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { ZumiLogo } from './zumi-logo'

const ROTATE_MS = 3500

/**
 * Kutish ekrani. Zumi javob yozguncha bo'sh spinner o'rniga bola qiziqib
 * qoladigan narsa ko'rsatiladi: har 3.5 soniyada yangi "Bilasanmi?" fakti.
 *
 * Faktlar tarjima faylidan — ular darhol chiqishi kerak, ular uchun yana
 * bir AI chaqiruvi qilish mantiqsiz.
 */
export function ZumiThinking({ text }: { text: string }) {
  const { t } = useTranslation()
  const facts = t('thinking.facts', { returnObjects: true }) as string[]

  const [factIndex, setFactIndex] = useState(() =>
    Math.floor(Math.random() * facts.length),
  )

  useEffect(() => {
    // Matn kela boshlagach faktlar kerak emas — taymerni yoqmaymiz
    if (text) return

    const id = setInterval(() => {
      setFactIndex((i) => (i + 1) % facts.length)
    }, ROTATE_MS)

    return () => clearInterval(id)
  }, [text, facts.length])

  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <ZumiLogo className="animate-zumi-bob size-28 drop-shadow-xl" />

        <span className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-2.5 animate-bounce rounded-full bg-secondary"
              style={{ animationDelay: `${i * 0.16}s` }}
            />
          ))}
        </span>
      </div>

      {text ? (
        <Card className="w-full max-w-lg text-left">
          <CardContent>
            <p
              className="text-lg leading-relaxed font-semibold"
              aria-live="polite"
            >
              {text}
              <span className="ml-1 inline-block h-[1em] w-0.75 translate-y-[0.15em] animate-pulse bg-secondary align-middle" />
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card
          key={factIndex}
          className="animate-in fade-in slide-in-from-bottom-2 w-full max-w-md"
        >
          <CardContent className="space-y-2">
            <p className="flex items-center justify-center gap-2 text-xs font-extrabold tracking-widest text-secondary uppercase">
              <Sparkles className="size-4" />
              {t('thinking.didYouKnow')}
            </p>
            <p className="text-lg leading-relaxed font-bold">
              {facts[factIndex % facts.length]}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
