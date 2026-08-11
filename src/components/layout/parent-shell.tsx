import { Link, Outlet, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, LogOut } from 'lucide-react'

import { useSession } from '@/lib/session-context'
import { Button } from '@/components/ui/button'
import { ZumiLogo } from '@/components/zumi/zumi-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'

export function ParentShell() {
  const { t } = useTranslation()
  const { activeChild, signOut } = useSession()
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/kid" className="flex min-w-0 items-center gap-2.5">
            <ZumiLogo className="size-9 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">
                {t('parent.title')}
              </p>
              {activeChild && (
                <p className="truncate text-xs text-muted-foreground">
                  {activeChild.name}
                </p>
              )}
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="font-bold"
              onClick={() => navigate('/kid')}
            >
              <ArrowLeft />
              <span className="hidden sm:inline">{t('parent.childMode')}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                signOut()
                navigate('/')
              }}
              aria-label={t('parent.signOut')}
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
        <Outlet />
      </main>
    </div>
  )
}
