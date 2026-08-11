import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Loader2, TriangleAlert } from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { useSession } from '@/lib/session-context'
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

interface FormValues {
  email: string
  password: string
}

export function LoginPage() {
  const { t } = useTranslation()
  const { signIn } = useSession()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  // Xato xabarlari tilga bogʻliq — til almashsa sxema qayta quriladi
  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, t('auth.errors.emailRequired'))
          .email(t('auth.errors.emailInvalid')),
        password: z.string().min(1, t('auth.errors.passwordRequired')),
      }),
    [t],
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    mode: 'onBlur',
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: FormValues) {
    setServerError(null)
    try {
      await signIn(await api.auth.login(values))
      navigate('/kid')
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
              {t('auth.welcome')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('auth.welcomeSub')}
            </p>
          </div>

          <Form {...form}>
            {/* noValidate — brauzerning oʻz validatsiya oynachalarini oʻchiradi */}
            <form
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.email')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        autoFocus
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
                        autoComplete="current-password"
                      />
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

              <Button
                type="submit"
                disabled={busy}
                className="h-12 w-full rounded-xl bg-linear-to-r from-brand-start to-brand-end text-base font-extrabold text-brand-foreground"
              >
                {busy ? <Loader2 className="animate-spin" /> : null}
                {t('auth.loginCta')}
                {!busy && <ArrowRight />}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground">
            {t('auth.noAccount')}{' '}
            <Link
              to="/register"
              className="font-extrabold text-primary underline-offset-4 hover:underline"
            >
              {t('auth.signUpLink')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
