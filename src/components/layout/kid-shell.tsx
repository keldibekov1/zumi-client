import { NavLink, Outlet, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { FlaskConical, Gamepad2, Search, Settings, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { isMockAi } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ZumiLogo } from '@/components/zumi/zumi-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'

interface Tab {
  to: string
  icon: LucideIcon
  key: string
  end?: boolean
}

const TABS: Tab[] = [
  { to: '/kid', icon: Search, key: 'kid.tabs.discover', end: true },
  { to: '/kid/explore', icon: FlaskConical, key: 'kid.tabs.explore' },
  { to: '/kid/play', icon: Gamepad2, key: 'kid.tabs.play' },
  { to: '/kid/awards', icon: Trophy, key: 'kid.tabs.awards' },
]

export function KidShell() {
  const { t } = useTranslation()
  const { activeChild } = useSession()
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-background">
      {isMockAi && (
        <p className="bg-warning px-4 py-1.5 text-center text-xs font-extrabold text-warning-foreground">
          {t('kid.demoBanner')}
        </p>
      )}

      <div className="mx-auto flex w-full max-w-6xl gap-6 px-4 sm:px-6">
        {/* Desktop yon panel */}
        <aside className="sticky top-6 hidden h-fit w-56 shrink-0 py-6 lg:block">
          <nav className="flex flex-col gap-1" aria-label={t('kid.tabs.discover')}>
            {TABS.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-base font-extrabold transition-colors',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                <tab.icon className="size-5" />
                {t(tab.key)}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 pb-28 lg:pb-10">
          <header className="flex items-center justify-between gap-3 py-4 sm:py-6">
            <div className="flex min-w-0 items-center gap-3">
              <ZumiLogo className="size-12 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold">
                  {t('kid.greeting', {
                    name: activeChild?.name ?? t('kid.friend'),
                  })}
                </p>
                {activeChild && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="secondary"
                      className="rounded-full border-none bg-primary-soft text-primary"
                    >
                      {t('kid.level', { count: activeChild.level })}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="rounded-full border-none bg-warning-soft text-foreground"
                    >
                      {t('kid.xp', { count: activeChild.xp })}
                    </Badge>
                    {activeChild.streak > 0 && (
                      <Badge
                        variant="secondary"
                        className="rounded-full border-none bg-secondary-soft text-secondary"
                      >
                        {t('kid.streak', { count: activeChild.streak })}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <LanguageSwitcher />
              <ThemeToggle />
              <Button
                variant="outline"
                size="icon-sm"
                className="rounded-full"
                onClick={() => navigate('/parent')}
                aria-label={t('kid.parentPanel')}
              >
                <Settings />
              </Button>
            </div>
          </header>

          <main>
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobil pastki panel */}
      <nav
        aria-label={t('kid.tabs.discover')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex w-full max-w-md">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[11px] font-extrabold transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid size-9 place-items-center rounded-full transition-colors',
                      isActive && 'bg-primary-soft',
                    )}
                  >
                    <tab.icon className="size-5" />
                  </span>
                  {t(tab.key)}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
