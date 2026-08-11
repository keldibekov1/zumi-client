import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import {
  ArrowRight,
  Check,
  Lightbulb,
  Search,
  Star,
  TriangleAlert,
} from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import { cn } from '@/lib/utils'
import type { Game, GameResult } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ZumiThinking } from '@/components/zumi/zumi-thinking'

export function QuizPage() {
  const { t } = useTranslation()
  const { lessonId = '' } = useParams()
  const { activeChild } = useSession()
  const navigate = useNavigate()

  const [game, setGame] = useState<Game | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<GameResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!activeChild || !lessonId) return

    // `loading` boshlang'ich holatda true
    api.play
      .generate(lessonId, activeChild.id)
      .then(setGame)
      .catch((e: Error) => setError(e))
      .finally(() => setLoading(false))
  }, [lessonId, activeChild])

  if (loading) return <ZumiThinking text="" />

  if (error && !game) {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertDescription>
          {error instanceof ApiError && error.isAiUnavailable
            ? t('quiz.notPrepared')
            : error.message}
        </AlertDescription>
      </Alert>
    )
  }

  if (!game) return null

  const questions = game.payload.questions
  const question = questions[index]

  // ---- Natija ----
  if (result) {
    return (
      <div className="animate-in fade-in zoom-in-95 space-y-5">
        <div className="space-y-4 text-center">
          <span className="mx-auto grid size-32 place-items-center rounded-full bg-warning text-4xl font-extrabold text-warning-foreground">
            {result.score}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {t('quiz.correctCount', { correct: result.correctCount, total: result.totalCount })}
          </h1>
          <Badge className="rounded-full bg-play-soft px-4 py-1.5 text-base text-play hover:bg-play-soft">
            <Star className="size-4" />
            {t('quiz.xpEarned', { count: result.xpEarned })}
          </Badge>
        </div>

        <div className="space-y-3">
          {result.breakdown.map((b, i) => (
            <Card
              key={i}
              className={cn(
                'border-2 shadow-none',
                b.correct
                  ? 'border-success/40 bg-success-soft'
                  : 'border-border bg-card',
              )}
            >
              <CardContent className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full',
                    b.correct
                      ? 'bg-success text-success-foreground'
                      : 'bg-warning text-warning-foreground',
                  )}
                >
                  {b.correct ? (
                    <Check className="size-4" />
                  ) : (
                    <Lightbulb className="size-4" />
                  )}
                </span>
                <p className="pt-1 leading-relaxed font-bold">{b.explanation}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button size="kid" className="w-full" onClick={() => navigate('/kid')}>
          <Search />
          {t('quiz.newQuestion')}
        </Button>
      </div>
    )
  }

  // ---- Savol ----
  async function confirm() {
    if (picked === null || !activeChild || !game) return

    const nextAnswers = [...answers, picked]
    setAnswers(nextAnswers)
    setPicked(null)

    if (index + 1 < questions.length) {
      setIndex(index + 1)
      return
    }

    try {
      setLoading(true)
      setResult(
        await api.play.submit({
          childId: activeChild.id,
          gameId: game.id,
          answers: nextAnswers,
        }),
      )
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t('quiz.submitFailed')))
    } finally {
      setLoading(false)
    }
  }

  const isLast = index + 1 === questions.length

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-extrabold text-muted-foreground">
          {t('quiz.progress', { current: index + 1, total: questions.length })}
        </p>
        <Progress
          value={((index + 1) / questions.length) * 100}
          className="h-3"
        />
      </div>

      <Card>
        <CardContent>
          <h1 className="text-2xl leading-snug font-extrabold text-balance">
            {question.question}
          </h1>
        </CardContent>
      </Card>

      {/* Radio o'rniga katta tugmalar — bola barmog'i uchun qulayroq */}
      <div
        className="space-y-3"
        role="radiogroup"
        aria-label={t('quiz.options')}
      >
        {question.options.map((option, i) => {
          const active = picked === i
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(i)}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl border-3 px-5 py-4 text-left text-base font-extrabold transition-colors',
                active
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-card hover:border-primary/40',
              )}
            >
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full border-2',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-muted-foreground/40',
                )}
              >
                {active && <Check className="size-3.5" />}
              </span>
              {option}
            </button>
          )
        })}
      </div>

      {error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <Button
        size="kid"
        className="w-full"
        disabled={picked === null}
        onClick={() => void confirm()}
      >
        {isLast ? t('quiz.finish') : t('quiz.next')}
        <ArrowRight />
      </Button>
    </div>
  )
}
