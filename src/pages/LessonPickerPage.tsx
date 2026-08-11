import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { FlaskConical, Gamepad2, Search, TriangleAlert } from 'lucide-react'

import { api } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import type { Discovery } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ZumiLogo } from '@/components/zumi/zumi-logo'

/**
 * Tajriba va Oʻyin boʻlimlari darsga bogʻlangan.
 * Bola tab orqali kirsa — avval qaysi kashfiyot boʻyicha ekanini tanlaydi.
 */
export function LessonPickerPage({ mode }: { mode: 'explore' | 'play' }) {
  const { t } = useTranslation()
  const { activeChild } = useSession()
  const navigate = useNavigate()

  const [items, setItems] = useState<Discovery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activeChild) return

    api.discover
      .history(activeChild.id)
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [activeChild])

  const copy =
    mode === 'explore'
      ? {
          Icon: FlaskConical,
          title: t('picker.exploreTitle'),
          verb: t('picker.tryVerb'),
          variant: 'success' as const,
        }
      : {
          Icon: Gamepad2,
          title: t('picker.playTitle'),
          verb: t('picker.playVerb'),
          variant: 'play' as const,
        }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-1/2 rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const withLessons = items.filter((d) => d.lesson)

  if (withLessons.length === 0) {
    return (
      <div className="animate-in fade-in space-y-5">
        <Card className="border-none bg-linear-to-br from-primary-soft to-secondary-soft shadow-none">
          <CardContent className="flex items-start gap-4">
            <ZumiLogo className="animate-float-soft size-16 shrink-0 drop-shadow-md" />
            <p className="pt-1 text-lg leading-relaxed font-bold text-balance">
              {mode === 'explore'
                ? t('picker.emptyExplore')
                : t('picker.emptyPlay')}
            </p>
          </CardContent>
        </Card>

        <Button size="kid" className="w-full" onClick={() => navigate('/kid')}>
          <Search />
          {t('picker.askQuestion')}
        </Button>
      </div>
    )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{copy.title}</h1>
        <p className="mt-1 font-semibold text-muted-foreground">
          {t('picker.which')}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {withLessons.map((discovery) => (
          <Card key={discovery.id} className="flex flex-col justify-between">
            <CardContent className="space-y-4">
              <p className="text-lg leading-snug font-extrabold text-balance">
                {discovery.lesson?.title}
              </p>
              <Button
                variant={copy.variant}
                size="kid"
                className="w-full"
                onClick={() =>
                  navigate(`/kid/${mode}/${discovery.lesson?.id ?? ''}`)
                }
              >
                <copy.Icon />
                {copy.verb}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
