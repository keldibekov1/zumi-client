export type Gender = 'BOY' | 'GIRL'
export type Language = 'UZ' | 'RU' | 'EN'
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

export interface Tokens {
  accessToken: string
  refreshToken: string
}

export interface Child {
  id: string
  name: string
  birthDate: string
  gender: Gender | null
  avatarUrl: string | null
  language: Language
  level: number
  xp: number
  streak: number
}

export interface Lesson {
  id: string
  title: string
  explanation: string
  funFacts: string[]
  followUps: string[]
}

export interface Discovery {
  id: string
  childId: string
  inputType: 'TEXT' | 'IMAGE' | 'VOICE'
  question: string | null
  detectedObject: string | null
  status: 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED'
  createdAt: string
  lesson: Lesson | null
}

export interface ExperimentStep {
  order: number
  text: string
}

export interface Experiment {
  id: string
  title: string
  goal: string
  materials: string[]
  steps: ExperimentStep[]
  expectedResult: string
  safetyNote: string | null
  difficulty: Difficulty
  durationMin: number
  xpReward: number
}

export interface ExperimentAttempt {
  id: string
  status: 'ASSIGNED' | 'SUBMITTED' | 'PASSED' | 'FAILED'
  score: number | null
  aiFeedback: string | null
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface Game {
  id: string
  type: 'QUIZ' | 'PUZZLE' | 'MATCH' | 'TRUE_FALSE' | 'ORDERING'
  title: string
  payload: { title: string; questions: QuizQuestion[] }
  xpReward: number
}

export interface GameResult {
  score: number
  correctCount: number
  totalCount: number
  xpEarned: number
  breakdown: { correct: boolean; explanation: string }[]
}

export interface Dashboard {
  child: { id: string; name: string; age: number }
  progress: { level: number; xp: number; streak: number }
  totals: {
    discoveries: number
    experimentsPassed: number
    gamesPlayed: number
    badges: number
  }
  topInterests: { topic: string; score: number }[]
  recentDiscoveries: { id: string; title: string; createdAt: string }[]
}

export interface ParentReport {
  id: string
  periodStart: string
  periodEnd: string
  summary: string
  strengths: string[]
  weakSpots: string[]
  recommendations: string[]
}
