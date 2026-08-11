import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Baby,
  FileText,
  Flame,
  FlaskConical,
  Gamepad2,
  Loader2,
  Search,
  Languages,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { api, ApiError, isMockAi } from '@/lib/api'
import { LANGUAGES } from '@/i18n'
import { useSession } from '@/lib/session-context'
import { intlLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import type { Dashboard, ParentReport } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export function ParentDashboardPage() {
  const { t } = useTranslation()
  const { activeChild, children, selectChild } = useSession()

  if (!activeChild) {
    return (
      <Alert>
        <Baby />
        <AlertDescription>{t('parent.addChildFirst')}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {children.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {children.map((child) => (
            <Button
              key={child.id}
              size="sm"
              variant={child.id === activeChild.id ? 'default' : 'outline'}
              className="rounded-full font-bold"
              onClick={() => selectChild(child)}
            >
              {child.name}
            </Button>
          ))}
        </div>
      )}

      {isMockAi && (
        <Alert className="border-warning bg-warning-soft">
          <Sparkles />
          <AlertTitle>{t('parent.demoTitle')}</AlertTitle>
          <AlertDescription>
            {t('parent.demoBody')}
          </AlertDescription>
        </Alert>
      )}

      <ContentLanguage
        key={`lang-${activeChild.id}`}
        childId={activeChild.id}
        current={activeChild.language}
      />

      {/* `key` — bola almashganda komponent qaytadan montaj bo'ladi,
          shuning uchun yuklanish holatini qo'lda tiklash kerak emas */}
      <ChildReport key={activeChild.id} childId={activeChild.id} />
    </div>
  )
}

/**
 * Bolaning kontent tili — interfeys tilidan alohida.
 *
 * Sabab: ota-ona panelni oʻzi uchun ruschaga oʻtkazishi mumkin, lekin
 * bola oʻzbekcha oʻrganishda davom etishi kerak. Shuning uchun bu ikkisi
 * bogʻlanmagan.
 */
function ContentLanguage({
  childId,
  current,
}: {
  childId: string
  current: string
}) {
  const { t } = useTranslation()
  const { reloadChildren } = useSession()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function change(next: string) {
    setSaving(true)
    setError(null)
    try {
      await api.children.update(childId, { language: next })
      await reloadChildren()
    } catch {
      setError(t('parent.languageFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <Languages className="size-5" />
          </span>
          <div>
            <p className="font-extrabold">{t('parent.contentLanguage')}</p>
            <p className="text-sm text-muted-foreground">
              {error ?? t('parent.contentLanguageHint')}
            </p>
          </div>
        </div>

        <Select
          value={current}
          disabled={saving}
          onValueChange={(v) => void change(v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lng) => (
              <SelectItem key={lng} value={lng.toUpperCase()}>
                {t(`lang.${lng}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}

function ChildReport({ childId }: { childId: string }) {
  const { t, i18n } = useTranslation()
  const [data, setData] = useState<Dashboard | null>(null)
  const [reports, setReports] = useState<ParentReport[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([api.dashboard.get(childId), api.dashboard.reports(childId)])
      .then(([dashboard, reportList]) => {
        if (cancelled) return
        setData(dashboard)
        setReports(reportList)
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [childId])

  async function generateReport() {
    setGenerating(true)
    setError(null)

    try {
      const report = await api.dashboard.generateReport(childId)
      setReports((current) => [report, ...current])
    } catch (e) {
      setError(
        e instanceof ApiError && e.isAiUnavailable
          ? t('parent.reportFailed')
          : e instanceof Error
            ? e.message
            : t('parent.loadFailed'),
      )
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    )
  }

  const stats: { icon: LucideIcon; value: number; label: string; tone: string }[] =
    data
      ? [
          {
            icon: Search,
            value: data.totals.discoveries,
            label: t('parent.stats.discoveries'),
            tone: 'bg-primary-soft text-primary',
          },
          {
            icon: FlaskConical,
            value: data.totals.experimentsPassed,
            label: t('parent.stats.experiments'),
            tone: 'bg-success-soft text-success',
          },
          {
            icon: Gamepad2,
            value: data.totals.gamesPlayed,
            label: t('parent.stats.games'),
            tone: 'bg-play-soft text-play',
          },
          {
            icon: Flame,
            value: data.progress.streak,
            label: t('parent.stats.streak'),
            tone: 'bg-secondary-soft text-secondary',
          },
        ]
      : []

  return (
    <div className="space-y-8">
      {error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {data && (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold">{t('parent.overview')}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="flex items-center gap-3">
                    <span
                      className={cn(
                        'grid size-10 shrink-0 place-items-center rounded-xl',
                        stat.tone,
                      )}
                    >
                      <stat.icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-2xl leading-none font-extrabold">
                        {stat.value}
                      </p>
                      <p className="mt-1 truncate text-xs font-semibold text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {data.topInterests.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold">{t('parent.interests')}</h2>
              <Card>
                <CardContent className="space-y-3">
                  {data.topInterests.map((interest) => (
                    <div
                      key={interest.topic}
                      className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3"
                    >
                      <span className="truncate text-sm font-bold">
                        {interest.topic}
                      </span>
                      <Progress
                        value={
                          (interest.score / data.topInterests[0].score) * 100
                        }
                      />
                      <span className="text-sm font-semibold text-muted-foreground">
                        {interest.score}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>
          )}

          {data.recentDiscoveries.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold">{t('parent.recentQuestions')}</h2>
              <Card>
                <CardContent className="divide-y divide-border">
                  {data.recentDiscoveries.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span className="font-semibold">{d.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(d.createdAt).toLocaleDateString(intlLocale(i18n.language))}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>
          )}
        </>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{t('parent.weeklyReports')}</h2>
          <Button
            size="sm"
            className="rounded-full font-bold"
            onClick={() => void generateReport()}
            disabled={generating}
          >
            {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {generating ? t('parent.generating') : t('parent.newReport')}
          </Button>
        </div>

        {reports.length === 0 ? (
          <Alert>
            <FileText />
            <AlertDescription>
              {t('parent.noReports')}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold text-muted-foreground">
                    {new Date(report.periodStart).toLocaleDateString(intlLocale(i18n.language))} —{' '}
                    {new Date(report.periodEnd).toLocaleDateString(intlLocale(i18n.language))}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="leading-relaxed">{report.summary}</p>

                  {report.strengths.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-1.5">
                        <p className="font-extrabold">{t('parent.strengths')}</p>
                        <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
                          {report.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  {report.recommendations.length > 0 && (
                    <div className="space-y-1.5 rounded-xl bg-secondary-soft p-4">
                      <p className="font-extrabold">{t('parent.recommendations')}</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
                        {report.recommendations.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
