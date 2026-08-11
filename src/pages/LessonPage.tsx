import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  FlaskConical,
  Gamepad2,
  Lightbulb,
  MessageCircleQuestion,
  TriangleAlert,
} from 'lucide-react'

import { api } from '@/lib/api'
import type { Discovery } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function LessonPage() {
  const { t } = useTranslation()
  const { discoveryId = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  // Discover sahifasidan kelganda ma'lumot navigatsiya state'ida bo'ladi —
  // ortiqcha so'rov qilmaymiz. To'g'ridan-to'g'ri havola bilan kelinsa yuklaymiz.
  const preloaded = location.state as Discovery | null

  const [discovery, setDiscovery] = useState<Discovery | null>(preloaded)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (discovery || !discoveryId) return

    api.discover
      .byId(discoveryId)
      .then(setDiscovery)
      .catch((e: Error) => setError(e.message))
  }, [discovery, discoveryId])

  if (error) {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!discovery) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3 rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    )
  }

  const lesson = discovery.lesson
  if (!lesson) {
    return (
      <Alert>
        <TriangleAlert />
        <AlertDescription>
          {t('lesson.notPrepared')}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6">
      <div className="space-y-2">
        {discovery.detectedObject && (
          <Badge className="rounded-full bg-primary-soft text-primary hover:bg-primary-soft">
            {discovery.detectedObject}
          </Badge>
        )}
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {lesson.title}
        </h1>
      </div>

      <Card>
        <CardContent>
          <p className="text-lg leading-relaxed font-semibold text-pretty">
            {lesson.explanation}
          </p>
        </CardContent>
      </Card>

      {lesson.funFacts.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Lightbulb className="size-5 text-warning" />
            {t('lesson.funFacts')}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {lesson.funFacts.map((fact, i) => (
              <li key={i}>
                <Card className="h-full border-none bg-warning-soft shadow-none">
                  <CardContent>
                    <p className="leading-relaxed font-bold">{fact}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="success"
          size="kid"
          onClick={() => navigate(`/kid/explore/${lesson.id}`)}
        >
          <FlaskConical />
          {t('lesson.tryIt')}
        </Button>
        <Button
          variant="play"
          size="kid"
          onClick={() => navigate(`/kid/play/${lesson.id}`)}
        >
          <Gamepad2 />
          {t('lesson.playIt')}
        </Button>
      </div>

      {lesson.followUps.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <MessageCircleQuestion className="size-5 text-primary" />
            {t('lesson.whatElse')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {lesson.followUps.map((q) => (
              <Button
                key={q}
                variant="outline"
                className="h-auto rounded-full border-2 px-4 py-2.5 text-sm font-bold whitespace-normal"
                onClick={() => navigate('/kid', { state: { prefill: q } })}
              >
                {q}
              </Button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
