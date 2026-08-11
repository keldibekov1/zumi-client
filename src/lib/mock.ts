import type { Discovery, Experiment, Game } from './types'

/**
 * AI balansi to'ldirilmagunicha UI'ni ko'rsatish uchun tayyor ma'lumot.
 *
 * `VITE_MOCK_AI=true` bo'lganda faqat AI'ga bog'liq uchta endpoint almashtiriladi
 * (`/discover/ask`, `/explore/lesson/*`, `/play/lesson/*`). Auth, bolalar,
 * dashboard — hammasi haqiqiy backend'dan keladi.
 *
 * Balans to'lgach: .env.local dagi VITE_MOCK_AI ni false qiling — boshqa hech
 * qanday kod o'zgarmaydi.
 */

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const MOCK_DISCOVERY: Discovery = {
  id: 'mock-discovery',
  childId: 'mock-child',
  inputType: 'TEXT',
  question: 'Nega muz suvda suzadi?',
  detectedObject: 'muz',
  status: 'READY',
  createdAt: new Date().toISOString(),
  lesson: {
    id: 'mock-lesson',
    title: 'Muz nega cho\'kmaydi?',
    explanation:
      'Muz — bu qotib qolgan suv. U qotganda ichida kichkina havo joylari paydo bo\'ladi. Shuning uchun muz suvdan yengilroq bo\'ladi. Yengil narsalar esa suv ustida qoladi. Xuddi koptok kabi!',
    funFacts: [
      'Muzning faqat kichik uchi suv ustida ko\'rinadi.',
      'Aysberglar ham xuddi shunday suzadi.',
      'Ko\'l muzlaganda baliqlar pastda tirik qoladi.',
    ],
    followUps: [
      'Tosh nega cho\'kadi?',
      'Yog\' suv bilan aralashadimi?',
      'Nega qish kelganda ko\'l muzlaydi?',
    ],
  },
}

export const MOCK_EXPERIMENT: Experiment = {
  id: 'mock-experiment',
  title: 'Muz va tosh poygasi',
  goal: 'Qaysi narsa suzadi, qaysi biri cho\'kadi — o\'zing ko\'rasan.',
  materials: ['Shaffof stakan', 'Suv', 'Muz bo\'lagi', 'Kichkina tosh'],
  steps: [
    { order: 1, text: 'Stakanga yarmigacha suv quy.' },
    { order: 2, text: 'Muz bo\'lagini sekin suvga tashla.' },
    { order: 3, text: 'Nima bo\'lganini kuzat.' },
    { order: 4, text: 'Endi kichkina toshni tashla.' },
    { order: 5, text: 'Ikkalasini solishtir.' },
  ],
  expectedResult:
    'Muz suv ustida qoladi, tosh esa pastga tushadi. Demak muz yengilroq!',
  safetyNote:
    'Suv to\'kilishi mumkin — stakanni stol o\'rtasiga qo\'ying va yoningizda turing.',
  difficulty: 'EASY',
  durationMin: 10,
  xpReward: 20,
}

export const MOCK_GAME: Game = {
  id: 'mock-game',
  type: 'QUIZ',
  title: 'Muz haqida savollar',
  xpReward: 10,
  payload: {
    title: 'Muz haqida savollar',
    questions: [
      {
        question: 'Muz suvga tashlansa nima bo\'ladi?',
        options: ['Suzadi', 'Cho\'kadi', 'Yo\'qoladi'],
        correctIndex: 0,
        explanation: 'To\'g\'ri! Muz suvdan yengil, shuning uchun suzadi.',
      },
      {
        question: 'Muz nimadan hosil bo\'ladi?',
        options: ['Qumdan', 'Suvdan', 'Havodan'],
        correctIndex: 1,
        explanation: 'Ha! Muz — bu sovuqda qotib qolgan suv.',
      },
      {
        question: 'Tosh suvga tashlansa nima bo\'ladi?',
        options: ['Suzadi', 'Uchadi', 'Cho\'kadi'],
        correctIndex: 2,
        explanation: 'Barakalla! Tosh og\'ir, shuning uchun pastga tushadi.',
      },
    ],
  },
}

/** AI kutishini taqlid qiladi — yuklanish holatlari real ko'rinsin */
export async function mockAi<T>(value: T, ms = 1400): Promise<T> {
  await delay(ms)
  return value
}
