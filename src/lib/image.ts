export interface PickedImage {
  /** `data:` prefiksisiz toza base64 — backend shuni kutadi */
  base64: string
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp'
  /** <img src> uchun to'liq data URL */
  previewUrl: string
}

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'] as const

/**
 * Rasmni o'qiydi va uzun tomonini 1024px gacha kichraytiradi.
 *
 * Nima uchun kichraytiramiz: telefon kamerasi 4-8 MB rasm beradi, u base64'da
 * yana 33% shishadi. AI uchun 1024px yetarli, lekin trafik va token sarfi
 * bir necha barobar kamayadi.
 */
export async function pickImage(file: File): Promise<PickedImage> {
  const mediaType = (ALLOWED as readonly string[]).includes(file.type)
    ? (file.type as PickedImage['mediaType'])
    : 'image/jpeg'

  const dataUrl = await readAsDataUrl(file)
  const resized = await resize(dataUrl, 1024, mediaType)

  return {
    base64: resized.slice(resized.indexOf(',') + 1),
    mediaType,
    previewUrl: resized,
  }
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Rasmni o\'qib bo\'lmadi'))
    reader.readAsDataURL(file)
  })
}

function resize(
  dataUrl: string,
  maxEdge: number,
  mediaType: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
      if (scale === 1) {
        resolve(dataUrl)
        return
      }

      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL(mediaType, 0.85))
    }

    image.onerror = () => reject(new Error('Rasm formati qo\'llab-quvvatlanmaydi'))
    image.src = dataUrl
  })
}
