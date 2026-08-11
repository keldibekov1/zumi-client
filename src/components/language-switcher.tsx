import { useTranslation } from 'react-i18next'
import { Check, Languages } from 'lucide-react'

import { LANGUAGES } from '@/i18n'
import type { Language } from '@/i18n'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/** Tugmada ko'rinadigan qisqa belgi */
const SHORT: Record<Language, string> = { uz: 'UZ', en: 'EN', ru: 'RU' }

export function LanguageSwitcher({
  className,
  showLabel = false,
}: {
  className?: string
  /** Kengroq joyda qisqa belgi bilan birga ikonka ham chiqadi */
  showLabel?: boolean
}) {
  const { t, i18n } = useTranslation()
  const current = (i18n.resolvedLanguage ?? 'uz') as Language

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={showLabel ? 'sm' : 'icon-sm'}
          className={cn('rounded-full font-extrabold', className)}
          aria-label={t('lang.label')}
        >
          {showLabel ? (
            <>
              <Languages />
              {SHORT[current]}
            </>
          ) : (
            <span className="text-xs">{SHORT[current]}</span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-40">
        {LANGUAGES.map((lng) => (
          <DropdownMenuItem
            key={lng}
            onSelect={() => void i18n.changeLanguage(lng)}
            className="gap-2 font-semibold"
          >
            <span className="w-6 text-xs font-extrabold text-muted-foreground">
              {SHORT[lng]}
            </span>
            {t(`lang.${lng}`)}
            {current === lng && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
