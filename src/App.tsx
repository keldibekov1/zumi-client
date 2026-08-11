import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { SessionProvider } from '@/lib/session'
import { useSession } from '@/lib/session-context'
import { ZumiLogo } from '@/components/zumi/zumi-logo'
import { LandingPage } from '@/pages/landing/LandingPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'

/**
 * Landing va kirish darhol kerak — ular birinchi ochiladigan sahifalar.
 * Qolgani kechiktiriladi: kalendar (react-day-picker + date-fns) va ilova
 * ekranlari landing bundle'iga tushmasin.
 */
const KidShell = lazy(() =>
  import('@/components/layout/kid-shell').then((m) => ({ default: m.KidShell })),
)
const ParentShell = lazy(() =>
  import('@/components/layout/parent-shell').then((m) => ({
    default: m.ParentShell,
  })),
)
const ChildSetupPage = lazy(() =>
  import('@/pages/ChildSetupPage').then((m) => ({ default: m.ChildSetupPage })),
)
const DiscoverPage = lazy(() =>
  import('@/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
)
const LessonPage = lazy(() =>
  import('@/pages/LessonPage').then((m) => ({ default: m.LessonPage })),
)
const LessonPickerPage = lazy(() =>
  import('@/pages/LessonPickerPage').then((m) => ({
    default: m.LessonPickerPage,
  })),
)
const ExperimentPage = lazy(() =>
  import('@/pages/ExperimentPage').then((m) => ({ default: m.ExperimentPage })),
)
const QuizPage = lazy(() =>
  import('@/pages/QuizPage').then((m) => ({ default: m.QuizPage })),
)
const AwardsPage = lazy(() =>
  import('@/pages/AwardsPage').then((m) => ({ default: m.AwardsPage })),
)
const ParentDashboardPage = lazy(() =>
  import('@/pages/ParentDashboardPage').then((m) => ({
    default: m.ParentDashboardPage,
  })),
)

function FullPageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background">
      <ZumiLogo alt="Zumi AI" className="animate-zumi-bob size-20" />
    </div>
  )
}

/** Token yo'q bo'lsa kirish ekraniga qaytaradi */
function RequireAuth() {
  const { isAuthed, loading } = useSession()

  if (loading) return <FullPageLoader />
  if (!isAuthed) return <Navigate to="/login" replace />
  return <Outlet />
}

/**
 * Kirgan foydalanuvchini login/register formasidan ilovaga qaytaradi.
 *
 * Landingdagi "Kirish" tugmasi shu marshrutga olib keladi — sessiya tirik
 * bo'lsa forma umuman ochilmaydi. Bola profili bor-yo'qligiga qarab
 * to'g'ridan-to'g'ri kerakli ekranga tushadi.
 */
function RedirectIfAuthed() {
  const { isAuthed, children, loading } = useSession()

  if (loading) return <FullPageLoader />
  if (isAuthed) {
    return <Navigate to={children.length > 0 ? '/kid' : '/setup'} replace />
  }
  return <Outlet />
}

/** Bola profili yaratilmagan bo'lsa setup ekraniga yuboradi */
function RequireChild() {
  const { children, loading } = useSession()

  if (loading) return <FullPageLoader />
  if (children.length === 0) return <Navigate to="/setup" replace />
  return <Outlet />
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Suspense fallback={<FullPageLoader />}>
          <Routes>
            {/* Ochiq sahifalar */}
            <Route path="/" element={<LandingPage />} />
            <Route element={<RedirectIfAuthed />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route path="/setup" element={<ChildSetupPage />} />

              <Route element={<RequireChild />}>
                {/* Bola rejimi */}
                <Route path="/kid" element={<KidShell />}>
                  <Route index element={<DiscoverPage />} />
                  <Route path="lesson/:discoveryId" element={<LessonPage />} />
                  <Route
                    path="explore"
                    element={<LessonPickerPage mode="explore" />}
                  />
                  <Route
                    path="explore/:lessonId"
                    element={<ExperimentPage />}
                  />
                  <Route
                    path="play"
                    element={<LessonPickerPage mode="play" />}
                  />
                  <Route path="play/:lessonId" element={<QuizPage />} />
                  <Route path="awards" element={<AwardsPage />} />
                </Route>

                {/* Ota-ona rejimi */}
                <Route path="/parent" element={<ParentShell />}>
                  <Route index element={<ParentDashboardPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SessionProvider>
  )
}
