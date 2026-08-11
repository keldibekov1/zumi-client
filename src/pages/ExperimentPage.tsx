import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  PartyPopper,
  ShieldAlert,
  Sparkles,
  Star,
  ThumbsUp,
  TriangleAlert,
  X,
} from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { pickImage } from '@/lib/image'
import type { PickedImage } from '@/lib/image'
import { useSession } from '@/lib/session-context'
import type { Experiment, ExperimentAttempt } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ZumiThinking } from '@/components/zumi/zumi-thinking'

export function ExperimentPage() {
  const { t } = useTranslation()
  const { lessonId = '' } = useParams()
  const { activeChild } = useSession()
  const fileRef = useRef<HTMLInputElement>(null)

  const [experiment, setExperiment] = useState<Experiment | null>(null)
  const [attempt, setAttempt] = useState<ExperimentAttempt | null>(null)
  const [answer, setAnswer] = useState('')
  const [proof, setProof] = useState<PickedImage | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!activeChild || !lessonId) return

    // `loading` boshlang'ich holatda allaqachon true
    api.explore
      .generate(lessonId, activeChild.id)
      .then(setExperiment)
      .catch((e: Error) => setError(e))
      .finally(() => setLoading(false))
  }, [lessonId, activeChild])

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setProof(await pickImage(file))
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t('discover.imageError')))
    } finally {
      event.target.value = ''
    }
  }

  async function submit() {
    if (!activeChild || !experiment) return

    setSubmitting(true)
    setError(null)

    try {
      setAttempt(
        await api.explore.submit({
          childId: activeChild.id,
          experimentId: experiment.id,
          ...(answer.trim() ? { answer: answer.trim() } : {}),
          ...(proof ? { proofImageBase64: proof.base64 } : {}),
        }),
      )
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t('experiment.submitFailed')))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <ZumiThinking text="" />

  if (error && !experiment) {
    return (
      <Alert variant="destructive">
        <TriangleAlert />
        <AlertDescription>
          {error instanceof ApiError && error.isAiUnavailable
            ? t('experiment.notPrepared')
            : error.message}
        </AlertDescription>
      </Alert>
    )
  }

  if (!experiment) return null

  // ---- Natija ekrani ----
  if (attempt) {
    const passed = attempt.status === 'PASSED'
    const Icon = passed ? PartyPopper : ThumbsUp

    return (
      <div className="animate-in fade-in zoom-in-95 space-y-5 text-center">
        <span
          className={`mx-auto grid size-28 place-items-center rounded-full ${
            passed
              ? 'bg-success text-success-foreground'
              : 'bg-warning text-warning-foreground'
          }`}
        >
          <Icon className="size-14" />
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight">
          {passed ? t('experiment.greatJob') : t('experiment.goodTry')}
        </h1>

        {attempt.score !== null && (
          <Badge className="rounded-full bg-warning-soft px-4 py-1.5 text-base text-foreground hover:bg-warning-soft">
            <Star className="size-4" />
            {t('experiment.points', { count: attempt.score })}
          </Badge>
        )}

        <Card className="text-left">
          <CardContent>
            <p className="text-lg leading-relaxed font-semibold whitespace-pre-line">
              {attempt.aiFeedback}
            </p>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          size="kid"
          className="w-full border-2"
          onClick={() => setAttempt(null)}
        >
          {t('experiment.viewAgain')}
        </Button>
      </div>
    )
  }

  // ---- Tajriba ekrani ----
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance">
          {experiment.title}
        </h1>
        <p className="text-lg font-semibold text-muted-foreground text-pretty">
          {experiment.goal}
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <h2 className="text-lg font-extrabold">{t('experiment.whatYouNeed')}</h2>
          <div className="flex flex-wrap gap-2">
            {experiment.materials.map((m) => (
              <Badge
                key={m}
                variant="outline"
                className="rounded-full border-2 px-3.5 py-1.5 text-sm font-bold"
              >
                {m}
              </Badge>
            ))}
          </div>
          <p className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <Clock className="size-4" />
            {t('experiment.minutes', { count: experiment.durationMin })}
          </p>
        </CardContent>
      </Card>

      {experiment.safetyNote && (
        <Alert className="border-warning bg-warning-soft">
          <ShieldAlert className="text-warning-foreground" />
          <AlertTitle>{t('experiment.forParents')}</AlertTitle>
          <AlertDescription>{experiment.safetyNote}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="space-y-4">
          <h2 className="text-lg font-extrabold">{t('experiment.steps')}</h2>
          <ol className="space-y-3">
            {experiment.steps.map((step) => (
              <li key={step.order} className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-extrabold text-primary-foreground">
                  {step.order}
                </span>
                <span className="pt-1.5 leading-relaxed font-bold">
                  {step.text}
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h2 className="text-lg font-extrabold">{t('experiment.whatDidYouSee')}</h2>

          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={t('experiment.answerPlaceholder')}
            maxLength={1000}
            rows={3}
            className="resize-none rounded-2xl border-2 text-base font-semibold md:text-base"
            aria-label={t('experiment.answerLabel')}
          />

          {proof && (
            <div className="relative overflow-hidden rounded-2xl border-2 border-border">
              <img
                src={proof.previewUrl}
                alt={t('experiment.proofAlt')}
                className="max-h-64 w-full object-cover"
              />
              <Button
                variant="secondary"
                size="icon-sm"
                className="absolute top-2 right-2 rounded-full shadow-md"
                onClick={() => setProof(null)}
                aria-label={t('discover.removeImage')}
              >
                <X />
              </Button>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onFile}
            className="sr-only"
            tabIndex={-1}
          />

          {error && (
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              size="kid"
              className="border-2"
              onClick={() => fileRef.current?.click()}
            >
              <Camera />
              {t('experiment.photo')}
            </Button>
            <Button
              variant="success"
              size="kid"
              onClick={() => void submit()}
              disabled={submitting || (!answer.trim() && !proof)}
            >
              {submitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <CheckCircle2 />
              )}
              {submitting ? t('experiment.checking') : t('experiment.submit')}
            </Button>
          </div>

          {!answer.trim() && !proof && (
            <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-muted-foreground">
              <Sparkles className="size-4" />
              {t('experiment.hint')}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
