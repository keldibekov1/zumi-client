import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarDays, Loader2, TriangleAlert } from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import { dateLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { ZumiLogo } from '@/components/zumi/zumi-logo'

const MIN_AGE = 2
const MAX_AGE = 12

interface FormValues {
  name: string
  birthDate: Date
  gender?: 'BOY' | 'GIRL'
}

/** Kalendar sukut bo'yicha shu oyni ko'rsatadi — 5 yoshli bola uchun juda uzoq */
const defaultMonth = new Date(
  new Date().getFullYear() - 5,
  new Date().getMonth(),
)

export function ChildSetupPage() {
  const { t, i18n } = useTranslation()
  const { reloadChildren } = useSession()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

  // Xato xabarlari tilga bogʻliq — til almashsa sxema qayta quriladi
  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t('setup.errors.nameShort')),
        birthDate: z
          .date({ message: t('setup.errors.dateRequired') })
          .refine((d) => d <= new Date(), t('setup.errors.dateFuture')),
        gender: z.enum(['BOY', 'GIRL']).optional(),
      }),
    [t],
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    mode: 'onBlur',
    defaultValues: { name: '' },
  })

  async function onSubmit(values: FormValues) {
    setServerError(null)
    try {
      await api.children.create({
        name: values.name,
        birthDate: format(values.birthDate, 'yyyy-MM-dd'),
        ...(values.gender ? { gender: values.gender } : {}),
        // Zumi shu tilda tushuntiradi. Keyin ota-ona panelidan oʻzgartirsa boʻladi.
        language: i18n.resolvedLanguage?.toUpperCase(),
      })
      await reloadChildren()
      navigate('/kid')
    } catch (e) {
      setServerError(
        e instanceof ApiError ? e.message : t('setup.errors.saveFailed'),
      )
    }
  }

  const busy = form.formState.isSubmitting

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-3 text-center">
          <ZumiLogo className="mx-auto size-20 drop-shadow-md" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {t('setup.title')}
            </h1>
            <p className="text-sm font-semibold text-muted-foreground">
              {t('setup.subtitle')}
            </p>
          </div>
        </div>

        <Card>
          <CardContent>
            <Form {...form}>
              <form
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('setup.name')}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t('setup.namePlaceholder')}
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Brauzerning `type="date"` maydoni ishlatilmaydi:
                    u har platformada boshqacha ko'rinadi va dizaynga bo'ysunmaydi. */}
                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('setup.birthDate')}</FormLabel>
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-12 w-full justify-start rounded-xl border-2 px-4 text-base font-semibold',
                                !field.value && 'text-muted-foreground',
                              )}
                            >
                              <CalendarDays className="text-primary" />
                              {field.value
                                ? format(field.value, 'd MMMM, yyyy', {
                                    locale: dateLocale(i18n.language),
                                  })
                                : t('setup.pickDate')}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            locale={dateLocale(i18n.language)}
                            selected={field.value}
                            defaultMonth={field.value ?? defaultMonth}
                            captionLayout="dropdown"
                            startMonth={
                              new Date(new Date().getFullYear() - MAX_AGE, 0)
                            }
                            endMonth={
                              new Date(new Date().getFullYear() - MIN_AGE, 11)
                            }
                            disabled={{ after: new Date() }}
                            onSelect={(date) => {
                              field.onChange(date)
                              setCalendarOpen(false)
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormDescription>
                        {t('setup.birthHint')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t('setup.gender')}{' '}
                        <span className="font-semibold text-muted-foreground">
                          {t('setup.optional')}
                        </span>
                      </FormLabel>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {(
                            [
                              { value: 'BOY', label: t('setup.boy') },
                              { value: 'GIRL', label: t('setup.girl') },
                            ] as const
                          ).map((option) => {
                            const active = field.value === option.value
                            return (
                              <Button
                                key={option.value}
                                type="button"
                                variant="outline"
                                aria-pressed={active}
                                onClick={() =>
                                  field.onChange(active ? undefined : option.value)
                                }
                                className={cn(
                                  'h-12 rounded-xl border-2 text-base font-bold',
                                  active &&
                                    'border-primary bg-primary-soft text-primary',
                                )}
                              >
                                {option.label}
                              </Button>
                            )
                          })}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {serverError && (
                  <Alert variant="destructive">
                    <TriangleAlert />
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" size="kid" className="w-full" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />}
                  {t('setup.submit')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
