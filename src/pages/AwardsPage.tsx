import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Flame, FlaskConical, Gamepad2, Search, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { api } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import type { Dashboard } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'

const XP_PER_LEVEL = 100

export function AwardsPage() {
  const { t } = useTranslation()
  const { activeChild } = useSession()
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activeChild) return

    api.dashboard
      .get(activeChild.id)
      .then(setData)
      .catch((e: Error) => setError(e.message))
  }, [activeChild])

  if (error) {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/2 rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const xpInLevel = data.progress.xp % XP_PER_LEVEL

  const stats: { icon: LucideIcon; value: number; label: string; tone: string }[] =
    [
      {
        icon: Search,
        value: data.totals.discoveries,
        label: t('awards.stats.discoveries'),
        tone: 'bg-primary-soft text-primary',
      },
      {
        icon: FlaskConical,
        value: data.totals.experimentsPassed,
        label: t('awards.stats.experiments'),
        tone: 'bg-success-soft text-success',
      },
      {
        icon: Gamepad2,
        value: data.totals.gamesPlayed,
        label: t('awards.stats.games'),
        tone: 'bg-play-soft text-play',
      },
      {
        icon: Flame,
        value: data.progress.streak,
        label: t('awards.stats.streak'),
        tone: 'bg-secondary-soft text-secondary',
      },
    ]

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          {t('awards.title')}
        </h1>
        <p className="mt-1 font-semibold text-muted-foreground">
          {t('awards.level', { count: data.progress.level })}
        </p>
      </div>

      <Card>
        <CardContent className="space-y-3">
          <Progress value={(xpInLevel / XP_PER_LEVEL) * 100} className="h-4" />
          <p className="font-bold text-muted-foreground">
            {t('awards.toNextLevel', { count: XP_PER_LEVEL - xpInLevel })}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="text-center">
            <CardContent className="space-y-2">
              <span
                className={`mx-auto grid size-11 place-items-center rounded-2xl ${stat.tone}`}
              >
                <stat.icon className="size-5" />
              </span>
              <p className="text-3xl leading-none font-extrabold">
                {stat.value}
              </p>
              <p className="text-xs font-bold text-muted-foreground">
                {stat.label}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.topInterests.length > 0 && (
        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-lg font-extrabold">{t('awards.topTopics')}</h2>
            <div className="space-y-3">
              {data.topInterests.map((interest) => (
                <div
                  key={interest.topic}
                  className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3"
                >
                  <span className="truncate text-sm font-bold">
                    {interest.topic}
                  </span>
                  <Progress
                    value={(interest.score / data.topInterests[0].score) * 100}
                    className="h-3"
                  />
                  <span className="text-sm font-bold text-muted-foreground">
                    {interest.score}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
