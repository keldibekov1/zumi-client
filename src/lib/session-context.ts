import { createContext, useContext } from 'react'
import type { Child, Tokens } from './types'

export interface SessionValue {
  isAuthed: boolean
  children: Child[]
  activeChild: Child | null
  loading: boolean
  signIn: (tokens: Tokens) => Promise<void>
  signOut: () => void
  selectChild: (child: Child) => void
  reloadChildren: () => Promise<void>
}

/**
 * Kontekst va hook provider'dan alohida faylda turadi:
 * bir fayl ham komponent, ham oddiy funksiya eksport qilsa,
 * Vite'ning Fast Refresh'i ishlamay qoladi.
 */
export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession faqat SessionProvider ichida ishlaydi')
  return value
}
