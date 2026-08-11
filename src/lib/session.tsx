import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, tokenStore } from './api'
import { SessionContext } from './session-context'
import type { SessionValue } from './session-context'
import type { Child, Tokens } from './types'

const CHILD_KEY = 'zumi.childId'

export function SessionProvider({ children: node }: { children: ReactNode }) {
  // Faqat token borligi emas — muddati ham tekshiriladi
  const [isAuthed, setIsAuthed] = useState(() => tokenStore.hasSession())
  const [children, setChildren] = useState<Child[]>([])
  const [activeChildId, setActiveChildId] = useState<string | null>(() =>
    localStorage.getItem(CHILD_KEY),
  )
  // Token yo'q bo'lsa yuklanadigan narsa ham yo'q — darhol tayyor holat.
  // Boshlang'ich qiymatni to'g'ri berish effekt ichida setState chaqirishdan qutqaradi.
  const [loading, setLoading] = useState(() => tokenStore.hasSession())

  // Ataylab `async` emas: barcha setState chaqiruvlari `.then/.catch/.finally`
  // ichida bo'lsa, effekt tanasida sinxron holat o'zgarishi yuz bermaydi.
  const reloadChildren = useCallback((): Promise<void> => {
    if (!tokenStore.hasSession()) return Promise.resolve()

    return api.children
      .list()
      .then((list) => {
        setChildren(list)
        // Tanlangan bola o'chirilgan bo'lsa — birinchisiga qaytamiz
        setActiveChildId((current) =>
          current && list.some((c) => c.id === current)
            ? current
            : (list[0]?.id ?? null),
        )
      })
      .catch(() => {
        setIsAuthed(false)
        setChildren([])
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    void reloadChildren()
  }, [reloadChildren])

  useEffect(() => {
    if (activeChildId) localStorage.setItem(CHILD_KEY, activeChildId)
    else localStorage.removeItem(CHILD_KEY)
  }, [activeChildId])

  const signIn = useCallback(
    async (tokens: Tokens) => {
      tokenStore.set(tokens)
      setIsAuthed(true)
      await reloadChildren()
    },
    [reloadChildren],
  )

  const signOut = useCallback(() => {
    tokenStore.clear()
    localStorage.removeItem(CHILD_KEY)
    setIsAuthed(false)
    setChildren([])
    setActiveChildId(null)
  }, [])

  const selectChild = useCallback((child: Child) => {
    setActiveChildId(child.id)
  }, [])

  const value = useMemo<SessionValue>(
    () => ({
      isAuthed,
      children,
      activeChild: children.find((c) => c.id === activeChildId) ?? null,
      loading,
      signIn,
      signOut,
      selectChild,
      reloadChildren,
    }),
    [
      isAuthed,
      children,
      activeChildId,
      loading,
      signIn,
      signOut,
      selectChild,
      reloadChildren,
    ],
  )

  return <SessionContext.Provider value={value}>{node}</SessionContext.Provider>
}
