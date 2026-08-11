import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Check, Loader2, TriangleAlert } from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { AuthLayout } from './auth-layout'
import { PasswordInput } from './password-input'

const MIN_PASSWORD = 8

interface FormValues {
  fullName: string
  email: string
  password: string
}

export function RegisterPage() {
  const { t, i18n } = useTranslation()
  const { signIn } = useSession()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const schema = useMemo(
    () =>
      z.object({
        fullName: z.string().min(2, t('auth.errors.nameShort')),
        email: z
          .string()
          .min(1, t('auth.errors.emailRequired'))
          .email(t('auth.errors.emailInvalid')),
        password: z.string().min(MIN_PASSWORD, t('auth.errors.passwordShort')),
      }),
    [t],
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    mode: 'onBlur',
    defaultValues: { fullName: '', email: '', password: '' },
  })

  /**
   * Parol uzunligini jonli koʻrsatamiz — xatoni kutib turish shart emas.
   *
   * `form.watch` ishlatilmaydi: u butun formani har bosishda qayta
   * render qiladi va React Compiler bu komponentni optimallashtira olmaydi.
   * Oddiy state esa faqat shu belgini yangilaydi.
   */
  const [passwordLength, setPasswordLength] = useState(0)
  const passwordLongEnough = passwordLength >= MIN_PASSWORD

  async function onSubmit(values: FormValues) {
    setServerError(null)
    try {
      await signIn(
        await api.auth.register({
          ...values,
          // Ota-ona hisobotlari shu tilda keladi
          language: i18n.resolvedLanguage?.toUpperCase(),
        }),
      )
      // Yangi hisobda hali bola yoʻq — toʻgʻridan-toʻgʻri profil yaratishga
      navigate('/setup')
    } catch (e) {
      setServerError(
        e instanceof ApiError ? e.message : t('auth.errors.unexpected'),
      )
    }
  }

  const busy = form.formState.isSubmitting

  return (
    <AuthLayout>
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="space-y-1.5 text-center">
            <h2 className="text-2xl font-black tracking-tight">
              {t('auth.createAccount')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('auth.createSub')}
            </p>
          </div>

          <Form {...form}>
            <form
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.name')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        autoFocus
                        autoComplete="name"
                        className="h-12 rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.email')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        inputMode="email"
                        autoComplete="email"
                        className="h-12 rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.password')}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        autoComplete="new-password"
                        onChange={(e) => {
                          field.onChange(e)
                          setPasswordLength(e.target.value.length)
                        }}
                      />
                    </FormControl>

                    {/* Shart bajarilganini darhol koʻrsatamiz */}
                    <p
                      className={cn(
                        'flex items-center gap-1.5 text-xs font-semibold transition-colors',
                        passwordLongEnough
                          ? 'text-success'
                          : 'text-muted-foreground',
                      )}
                    >
                      <Check
                        className={cn(
                          'size-3.5 transition-opacity',
                          passwordLongEnough ? 'opacity-100' : 'opacity-40',
                        )}
                      />
                      {t('auth.passwordHint')}
                    </p>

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

              <Button
                type="submit"
                disabled={busy}
                className="h-12 w-full rounded-xl bg-linear-to-r from-brand-start to-brand-end text-base font-extrabold text-brand-foreground"
              >
                {busy ? <Loader2 className="animate-spin" /> : null}
                {t('auth.registerCta')}
                {!busy && <ArrowRight />}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.hasAccount')}{' '}
            <Link
              to="/login"
              className="font-extrabold text-primary underline-offset-4 hover:underline"
            >
              {t('auth.signInLink')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
