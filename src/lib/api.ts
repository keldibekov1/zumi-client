import { MOCK_DISCOVERY, MOCK_EXPERIMENT, MOCK_GAME, mockAi } from './mock'
import type {
  Child,
  Dashboard,
  Discovery,
  Experiment,
  ExperimentAttempt,
  Game,
  GameResult,
  ParentReport,
  Tokens,
} from './types'

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const MOCK_AI = import.meta.env.VITE_MOCK_AI === 'true'

const TOKEN_KEY = 'zumi.accessToken'
const REFRESH_KEY = 'zumi.refreshToken'

/**
 * JWT ichidagi `exp` ni o'qiydi (millisekundda). Imzo tekshirilmaydi —
 * bu faqat "so'rov yuborishdan oldin muddati o'tganini bilish" uchun.
 * Haqiqiy tekshiruvni har doim server bajaradi.
 */
function tokenExpiry(token: string | null): number | null {
  const payload = token?.split('.')[1]
  if (!payload) return null

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const { exp } = JSON.parse(atob(padded)) as { exp?: number }
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

/** Soat farqi va tarmoq kechikishi uchun zaxira */
const EXPIRY_SKEW_MS = 10_000

function stillValid(token: string | null): boolean {
  const expiry = tokenExpiry(token)
  return expiry !== null && expiry - EXPIRY_SKEW_MS > Date.now()
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),

  set: (t: Tokens) => {
    localStorage.setItem(TOKEN_KEY, t.accessToken)
    localStorage.setItem(REFRESH_KEY, t.refreshToken)
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },

  accessValid: () => stillValid(localStorage.getItem(TOKEN_KEY)),
  refreshValid: () => stillValid(localStorage.getItem(REFRESH_KEY)),

  /**
   * Foydalanuvchi hali tizimda hisoblanadimi.
   *
   * Access token 15 daqiqada tugaydi, refresh esa 30 kun yashaydi —
   * shuning uchun access o'tgan bo'lsa ham sessiya tirik: uni yangilash
   * mumkin. Faqat ikkalasi ham o'tgandan keyin qayta kirish kerak.
   */
  hasSession: () => stillValid(localStorage.getItem(TOKEN_KEY)) ||
    stillValid(localStorage.getItem(REFRESH_KEY)),
}

/** Bir vaqtda bir nechta so'rov 401 olsa, refresh faqat bir marta ketsin */
let refreshInFlight: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  if (!tokenStore.refreshValid()) return false

  refreshInFlight ??= (async () => {
    try {
      const response = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokenStore.getRefresh() }),
      })
      if (!response.ok) return false

      tokenStore.set((await response.json()) as Tokens)
      return true
    } catch {
      return false
    } finally {
      refreshInFlight = null
    }
  })()

  return refreshInFlight
}

/** So'rovdan oldin access token muddati o'tgan bo'lsa, jimgina yangilaymiz */
async function ensureFreshToken(): Promise<void> {
  if (!tokenStore.accessValid() && tokenStore.refreshValid()) {
    await refreshSession()
  }
}

export class ApiError extends Error {
  // Parametr-xossa emas: tsconfig'da `erasableSyntaxOnly` yoqilgan
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }

  /** AI balansi/kalitiga bog'liq xatolar — foydalanuvchiga alohida ko'rsatamiz */
  get isAiUnavailable(): boolean {
    return this.status >= 500 || /credit|balance|api key|anthropic/i.test(this.message)
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  await ensureFreshToken()
  const token = tokenStore.get()

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })

  if (response.status === 401) {
    // Server tokenni rad etdi — bir marta yangilab, so'rovni takrorlaymiz
    if (allowRetry && (await refreshSession())) {
      return request<T>(path, init, false)
    }
    tokenStore.clear()
    throw new ApiError(401, 'Sessiya tugadi. Qaytadan kiring.')
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    const message =
      body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : `So'rov bajarilmadi (${response.status})`
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined })

const get = <T>(path: string) => request<T>(path)

export const api = {
  auth: {
    register: (data: {
      email: string
      fullName: string
      password: string
      /** Interfeys tili — hisobotlar shu tilda yoziladi */
      language?: string
    }) => post<Tokens>('/auth/register', data),

    login: (data: { email: string; password: string }) =>
      post<Tokens>('/auth/login', data),
  },

  children: {
    list: () => get<Child[]>('/children'),

    create: (data: {
      name: string
      birthDate: string
      gender?: string
      /** Bola koʻradigan AI kontenti shu tilda boʻladi */
      language?: string
    }) => post<Child>('/children', data),

    update: (id: string, data: { language?: string; name?: string }) =>
      request<Child>(`/children/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
  },

  // ---- AI'ga bog'liq uchta chaqiruv ----

  discover: {
    ask: (data: {
      childId: string
      question?: string
      imageBase64?: string
      imageMediaType?: string
    }) =>
      MOCK_AI
        ? mockAi({ ...MOCK_DISCOVERY, childId: data.childId })
        : post<Discovery>('/discover/ask', data),

    /**
     * `ask` bilan bir xil, lekin tushuntirish matni yozilayotgan payt
     * `onDelta` orqali bo'lak-bo'lak keladi (SSE).
     *
     * EventSource ishlatilmaydi — u faqat GET'ni qo'llab-quvvatlaydi,
     * bizga esa rasm base64'ini POST bilan yuborish kerak.
     */
    askStream: async (
      data: {
        childId: string
        question?: string
        imageBase64?: string
        imageMediaType?: string
      },
      onDelta: (text: string) => void,
    ): Promise<Discovery> => {
      if (MOCK_AI) return mockStreamDiscovery(data.childId, onDelta)

      await ensureFreshToken()

      const response = await fetch(`${BASE}/discover/ask/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tokenStore.get()
            ? { Authorization: `Bearer ${tokenStore.get()!}` }
            : {}),
        },
        body: JSON.stringify(data),
      })

      if (!response.ok || !response.body) {
        throw new ApiError(response.status, "Oqim ochilmadi")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let discovery: Discovery | null = null

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // SSE kadrlari bo'sh qator bilan ajratiladi
        let sep: number
        while ((sep = buffer.indexOf('\n\n')) !== -1) {
          const frame = buffer.slice(0, sep)
          buffer = buffer.slice(sep + 2)

          const payload = frame.startsWith('data: ') ? frame.slice(6) : null
          if (!payload) continue

          const event = JSON.parse(payload) as
            | { type: 'delta'; text: string }
            | { type: 'done'; discovery: Discovery }
            | { type: 'error'; message: string }

          if (event.type === 'delta') onDelta(event.text)
          else if (event.type === 'done') discovery = event.discovery
          else throw new ApiError(500, event.message)
        }
      }

      if (!discovery) throw new ApiError(500, 'Javob tugallanmadi')
      return discovery
    },

    history: (childId: string) =>
      MOCK_AI
        ? mockAi([{ ...MOCK_DISCOVERY, childId }], 300)
        : get<Discovery[]>(`/discover/history/${childId}`),

    byId: (id: string) =>
      MOCK_AI
        ? mockAi({ ...MOCK_DISCOVERY, id }, 300)
        : get<Discovery>(`/discover/${id}`),
  },

  explore: {
    generate: (lessonId: string, childId: string) =>
      MOCK_AI
        ? mockAi(MOCK_EXPERIMENT)
        : post<Experiment>(`/explore/lesson/${lessonId}?childId=${childId}`),

    submit: (data: {
      childId: string
      experimentId: string
      answer?: string
      proofImageBase64?: string
    }) =>
      MOCK_AI
        ? mockAi<ExperimentAttempt>({
            id: 'mock-attempt',
            status: 'PASSED',
            score: 85,
            aiFeedback:
              'Barakalla! Sen muzning suzganini to\'g\'ri payqading. Demak muz suvdan yengilroq ekan.\n\nSen haqiqiy olim kabi kuzatding!',
          })
        : post<ExperimentAttempt>('/explore/submit', data),
  },

  play: {
    generate: (lessonId: string, childId: string) =>
      MOCK_AI
        ? mockAi(MOCK_GAME)
        : post<Game>(`/play/lesson/${lessonId}?childId=${childId}`),

    submit: (data: { childId: string; gameId: string; answers: number[] }) =>
      MOCK_AI
        ? mockAi<GameResult>(scoreLocally(data.answers), 400)
        : post<GameResult>('/play/submit', data),
  },

  dashboard: {
    get: (childId: string) => get<Dashboard>(`/dashboard/${childId}`),
    reports: (childId: string) =>
      get<ParentReport[]>(`/dashboard/${childId}/reports`),
    generateReport: (childId: string) =>
      post<ParentReport>(`/dashboard/${childId}/reports`),
  },
}

/** Demo rejimda oqimni taqlid qiladi — UI'ni AI'siz sinash uchun */
async function mockStreamDiscovery(
  childId: string,
  onDelta: (text: string) => void,
): Promise<Discovery> {
  await new Promise((r) => setTimeout(r, 900))

  const text = MOCK_DISCOVERY.lesson?.explanation ?? ''
  for (const word of text.split(' ')) {
    onDelta(word + ' ')
    await new Promise((r) => setTimeout(r, 55))
  }

  await new Promise((r) => setTimeout(r, 300))
  return { ...MOCK_DISCOVERY, childId }
}

/** Mock rejimda viktorina natijasini lokal hisoblaymiz */
function scoreLocally(answers: number[]): GameResult {
  const questions = MOCK_GAME.payload.questions
  const breakdown = questions.map((q, i) => ({
    correct: answers[i] === q.correctIndex,
    explanation: q.explanation,
  }))
  const correctCount = breakdown.filter((b) => b.correct).length

  return {
    score: Math.round((correctCount / questions.length) * 100),
    correctCount,
    totalCount: questions.length,
    xpEarned: Math.max(Math.round((10 * correctCount) / questions.length), 2),
    breakdown,
  }
}

export const isMockAi = MOCK_AI
