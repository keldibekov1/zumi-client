import { useTranslation } from 'react-i18next'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { useTheme, THEMES } from '@/lib/theme-context'
import type { Theme } from '@/lib/theme-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const ICONS: Record<Theme, LucideIcon> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { theme, resolved, setTheme } = useTheme()

  // Tugmada amaldagi tema ko'rsatiladi, ro'yxatda esa tanlangan variant
  const TriggerIcon = resolved === 'dark' ? Moon : Sun

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn('rounded-full', className)}
          aria-label={t('theme.label')}
        >
          <TriggerIcon />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-40">
        {THEMES.map((option) => {
          const Icon = ICONS[option]
          return (
            <DropdownMenuItem
              key={option}
              onSelect={() => setTheme(option)}
              className="gap-2 font-semibold"
            >
              <Icon className="size-4" />
              {t(`theme.${option}`)}
              {theme === option && <Check className="ml-auto size-4" />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
