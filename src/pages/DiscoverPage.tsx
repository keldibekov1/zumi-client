import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Camera, ImageUp, Sparkles, TriangleAlert, X } from 'lucide-react'

import { api, ApiError } from '@/lib/api'
import { pickImage } from '@/lib/image'
import type { PickedImage } from '@/lib/image'
import { useSession } from '@/lib/session-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ZumiLogo } from '@/components/zumi/zumi-logo'
import { ZumiThinking } from '@/components/zumi/zumi-thinking'

export function DiscoverPage() {
  const { t } = useTranslation()
  const suggestions = t('discover.suggestions', {
    returnObjects: true,
  }) as string[]
  const { activeChild } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const fileRef = useRef<HTMLInputElement>(null)

  // Darsdagi "keyingi savol" tugmasi shu yerga prefill bilan qaytaradi
  const prefill = (location.state as { prefill?: string } | null)?.prefill ?? ''

  const [question, setQuestion] = useState(prefill)
  const [image, setImage] = useState<PickedImage | null>(null)
  const [busy, setBusy] = useState(false)
  const [streamed, setStreamed] = useState('')
  const [error, setError] = useState<ApiError | Error | null>(null)

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setImage(await pickImage(file))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t('discover.imageError')))
    } finally {
      // Bir xil faylni qayta tanlash ham ishlashi uchun
      event.target.value = ''
    }
  }

  async function ask(text?: string) {
    if (!activeChild) return

    const finalQuestion = (text ?? question).trim()
    if (!finalQuestion && !image) return

    setBusy(true)
    setStreamed('')
    setError(null)

    try {
      const discovery = await api.discover.askStream(
        {
          childId: activeChild.id,
          ...(finalQuestion ? { question: finalQuestion } : {}),
          ...(image
            ? { imageBase64: image.base64, imageMediaType: image.mediaType }
            : {}),
        },
        (delta) => setStreamed((current) => current + delta),
      )

      navigate(`/kid/lesson/${discovery.id}`, { state: discovery })
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t('discover.genericError')))
      setBusy(false)
    }
    // Muvaffaqiyatli holatda `busy` tiklanmaydi — sahifa almashadi va
    // kutish ekrani o'rniga bo'sh forma "chaqnab" ketmaydi.
  }

  if (busy) return <ZumiThinking text={streamed} />

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5">
      <Card className="border-none bg-linear-to-br from-primary-soft to-secondary-soft shadow-none">
        <CardContent className="flex items-start gap-4">
          <ZumiLogo className="animate-float-soft size-16 shrink-0 drop-shadow-md" />
          <p className="pt-1 text-lg leading-relaxed font-bold text-balance">
            {t('discover.prompt')}
          </p>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>
            {error instanceof ApiError && error.isAiUnavailable
              ? t('discover.aiUnavailable')
              : error.message}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="space-y-4">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t('discover.placeholder')}
            maxLength={500}
            rows={3}
            className="resize-none rounded-2xl border-2 text-base font-semibold md:text-base"
            aria-label={t('discover.questionLabel')}
          />

          {image && (
            <div className="relative overflow-hidden rounded-2xl border-2 border-border">
              <img
                src={image.previewUrl}
                alt={t('discover.selectedImage')}
                className="max-h-64 w-full object-cover"
              />
              <Button
                variant="secondary"
                size="icon-sm"
                className="absolute top-2 right-2 rounded-full shadow-md"
                onClick={() => setImage(null)}
                aria-label={t('discover.removeImage')}
              >
                <X />
              </Button>
            </div>
          )}

          {/* Brauzerning standart fayl tugmasi yashiringan — o'rniga o'z tugmamiz */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onFile}
            className="sr-only"
            tabIndex={-1}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              size="kid"
              className="border-2"
              onClick={() => fileRef.current?.click()}
            >
              {image ? <ImageUp /> : <Camera />}
              {image ? t('discover.otherPhoto') : t('discover.takePhoto')}
            </Button>
            <Button
              size="kid"
              onClick={() => void ask()}
              disabled={!question.trim() && !image}
            >
              <Sparkles />
              {t('discover.ask')}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        <p className="text-sm font-extrabold text-muted-foreground">
          {t('discover.orAsk')}
        </p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <Button
              key={s}
              variant="outline"
              className="h-auto rounded-full border-2 px-4 py-2.5 text-sm font-bold whitespace-normal"
              onClick={() => void ask(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
