import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  FlaskConical,
  Gamepad2,
  HeartHandshake,
  Lightbulb,
  LineChart,
  MessageCircleQuestion,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { ZumiMark } from '@/components/zumi/zumi-mark'
import { AppImage } from '@/components/app-image'

import heroImage from '@/assets/hero-discovery.webp'
import heroImage2x from '@/assets/hero-discovery@2x.webp'
import cameraImage from '@/assets/discover-camera.webp'
import cameraImage2x from '@/assets/discover-camera@2x.webp'
import experimentImage from '@/assets/experiment-ice.webp'
import experimentImage2x from '@/assets/experiment-ice@2x.webp'
import dashboardImage from '@/assets/parent-dashboard.webp'
import dashboardImage2x from '@/assets/parent-dashboard@2x.webp'

/**
 * Ikonka va rasm — koddan, matn — tarjimadan.
 * Shu bilan yangi til qo'shish faqat JSON fayl qo'shish demakdir.
 */
const MODULES = [
  {
    key: 'discover',
    icon: Search,
    title: 'Discover',
    tone: 'primary',
    image: cameraImage,
    image2x: cameraImage2x,
  },
  {
    key: 'explore',
    icon: FlaskConical,
    title: 'Explore',
    tone: 'success',
    image: experimentImage,
    image2x: experimentImage2x,
  },
  {
    key: 'play',
    icon: Gamepad2,
    title: 'Play & Learn',
    tone: 'play',
    image: null,
    image2x: null,
  },
  {
    key: 'parent',
    icon: LineChart,
    title: 'Parent Dashboard',
    tone: 'secondary',
    image: dashboardImage,
    image2x: dashboardImage2x,
  },
] as const

const STEP_ICONS: LucideIcon[] = [
  MessageCircleQuestion,
  Sparkles,
  FlaskConical,
  Trophy,
]

const TRUST_ICONS: LucideIcon[] = [ShieldCheck, HeartHandshake, Lightbulb]

const TONES = {
  primary: {
    chip: 'bg-primary-soft text-primary',
    ring: 'group-hover:border-primary/40',
  },
  success: {
    chip: 'bg-success-soft text-success',
    ring: 'group-hover:border-success/40',
  },
  play: { chip: 'bg-play-soft text-play', ring: 'group-hover:border-play/40' },
  secondary: {
    chip: 'bg-secondary-soft text-secondary',
    ring: 'group-hover:border-secondary/40',
  },
} as const

interface TitleBody {
  title: string
  body: string
}

export function LandingPage() {
  const { t } = useTranslation()

  const problemItems = t('landing.problem.items', {
    returnObjects: true,
  }) as string[]
  const steps = t('landing.steps.items', {
    returnObjects: true,
  }) as TitleBody[]
  const trust = t('landing.parent.trust', {
    returnObjects: true,
  }) as TitleBody[]
  const faq = t('landing.faq.items', { returnObjects: true }) as {
    q: string
    a: string
  }[]

  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader />

      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-primary/15 blur-3xl sm:size-96"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-32 -right-24 size-72 rounded-full bg-secondary/15 blur-3xl sm:size-96"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-20">
          <div className="space-y-6 text-center lg:text-left">
            <Badge
              variant="secondary"
              className="mx-auto gap-1.5 rounded-full border-none bg-secondary-soft px-4 py-1.5 text-secondary lg:mx-0"
            >
              <Sparkles className="size-3.5" />
              {t('landing.hero.badge')}
            </Badge>

            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t('landing.hero.titleBefore')}{' '}
              <span className="bg-linear-to-r from-primary to-play bg-clip-text text-transparent">
                {t('landing.hero.titleHighlight')}
              </span>{' '}
              {t('landing.hero.titleAfter')}
            </h1>

            <p className="mx-auto max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground lg:mx-0">
              {t('landing.hero.body')}
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="kid" className="w-full sm:w-auto">
                <Link to="/register">
                  {t('landing.hero.cta')}
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="kid"
                variant="outline"
                className="w-full border-2 sm:w-auto"
              >
                <a href="#qanday">{t('landing.hero.secondaryCta')}</a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-bold text-muted-foreground lg:justify-start">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-success" />
                {t('landing.hero.trustSafe')}
              </span>
              <span className="flex items-center gap-1.5">
                <Lightbulb className="size-4 text-warning" />
                {t('landing.hero.trustLanguage')}
              </span>
              <span className="flex items-center gap-1.5">
                <HeartHandshake className="size-4 text-secondary" />
                {t('landing.hero.trustParent')}
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-4xl border-4 border-card shadow-2xl shadow-primary/10">
              <AppImage
                src={heroImage}
                src2x={heroImage2x}
                alt={t('landing.hero.imageAlt')}
                className="aspect-3/2 w-full object-cover"
                width={1344}
                height={896}
                eager
              />
            </div>

            <div className="absolute -bottom-5 -left-2 hidden items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-xl sm:flex lg:-left-8">
              <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                <ZumiMark className="size-6" />
              </span>
              <div className="text-left">
                <p className="text-sm font-extrabold">
                  {t('landing.hero.floatTitle')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t('landing.hero.floatBody')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- MUAMMO ---------------- */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {t('landing.problem.title')}
            </h2>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              {t('landing.problem.body')}
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {problemItems.map((text) => (
              <Card key={text} className="border-dashed bg-background/60">
                <CardContent>
                  <p className="text-sm leading-relaxed font-semibold text-muted-foreground">
                    {text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- QANDAY ISHLAYDI ---------------- */}
      <section id="qanday" className="scroll-mt-24">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <Badge className="rounded-full bg-primary-soft text-primary hover:bg-primary-soft">
              {t('landing.steps.badge')}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {t('landing.steps.title')}
            </h2>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => {
              const Icon = STEP_ICONS[i] ?? Sparkles
              return (
                <li key={step.title}>
                  <Card className="h-full">
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                          <Icon className="size-5" />
                        </span>
                        <span className="text-2xl font-extrabold text-muted-foreground/40">
                          {i + 1}
                        </span>
                      </div>
                      <div>
                        <p className="font-extrabold">{step.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {step.body}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* ---------------- MODULLAR ---------------- */}
      <section
        id="modullar"
        className="scroll-mt-24 border-y border-border bg-card/50"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <Badge className="rounded-full bg-play-soft text-play hover:bg-play-soft">
              {t('landing.modules.badge')}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {t('landing.modules.title')}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {MODULES.map((mod) => {
              const tone = TONES[mod.tone]
              return (
                <Card
                  key={mod.key}
                  className={`group overflow-hidden border-2 transition-colors ${tone.ring}`}
                >
                  {mod.image && mod.image2x && (
                    <div className="-mt-6 mb-2 overflow-hidden border-b border-border">
                      <AppImage
                        src={mod.image}
                        src2x={mod.image2x}
                        alt={t(`landing.modules.${mod.key}.alt`)}
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone.chip}`}
                      >
                        <mod.icon className="size-5" />
                      </span>
                      <div>
                        <CardTitle className="text-lg">{mod.title}</CardTitle>
                        <p className="text-sm font-semibold text-muted-foreground">
                          {t(`landing.modules.${mod.key}.tagline`)}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed text-muted-foreground">
                      {t(`landing.modules.${mod.key}.body`)}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------------- OTA-ONA ---------------- */}
      <section id="ota-ona" className="scroll-mt-24">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="order-2 overflow-hidden rounded-4xl border-4 border-card shadow-2xl shadow-secondary/10 lg:order-1">
            <AppImage
              src={dashboardImage}
              src2x={dashboardImage2x}
              alt={t('landing.parent.imageAlt')}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="order-1 space-y-6 lg:order-2">
            <Badge className="rounded-full bg-secondary-soft text-secondary hover:bg-secondary-soft">
              {t('landing.parent.badge')}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {t('landing.parent.title')}
            </h2>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              {t('landing.parent.body')}
            </p>

            <Card className="border-l-4 border-l-secondary bg-secondary-soft/40">
              <CardContent>
                <p className="leading-relaxed font-semibold">
                  {t('landing.parent.quote')}
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3">
              {trust.map((item, i) => {
                const Icon = TRUST_ICONS[i] ?? ShieldCheck
                return (
                  <div key={item.title} className="space-y-2">
                    <Icon className="size-5 text-primary" />
                    <p className="text-sm font-extrabold">{item.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section
        id="savollar"
        className="scroll-mt-24 border-y border-border bg-card/50"
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="space-y-4 text-center">
            <Badge className="rounded-full bg-warning-soft text-foreground hover:bg-warning-soft">
              {t('landing.faq.badge')}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {t('landing.faq.title')}
            </h2>
          </div>

          <Accordion type="single" collapsible className="mt-8 w-full">
            {faq.map((item, i) => (
              <AccordionItem key={item.q} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base font-extrabold">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-brand-start to-brand-end px-6 py-12 text-center text-brand-foreground sm:px-12 lg:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-secondary/25 blur-2xl"
            />
            <div className="relative mx-auto max-w-2xl space-y-6">
              <ZumiMark className="animate-float-soft mx-auto size-16" />
              <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                {t('landing.cta.title')}
              </h2>
              <p className="text-lg leading-relaxed text-pretty text-white/85">
                {t('landing.cta.body')}
              </p>
              <Button
                asChild
                size="kid-lg"
                className="w-full bg-white text-primary hover:bg-white/90 sm:w-auto"
              >
                <Link to="/register">
                  {t('landing.cta.button')}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
