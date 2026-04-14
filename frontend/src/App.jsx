import { useState, useEffect } from 'react'
import HomePage from './pages/HomePage'
import TeacherLoginPage from './pages/TeacherLoginPage'
import TeacherDashboard from './pages/TeacherDashboard'
import StudentEntry from './pages/StudentEntry'
import AttendPage from './pages/AttendPage'

export default function App() {
  const [route, setRoute] = useState(window.location.pathname)

  useEffect(() => {
    const handler = () => setRoute(window.location.pathname)
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])

  const navigate = (path) => {
    window.history.pushState({}, '', path)
    setRoute(path)
  }

  const attendMatch = route.match(/^\/attend\/([^/]+)\/([^/]+)$/)
  if (attendMatch) return <AttendPage lessonId={attendMatch[1]} token={attendMatch[2]} navigate={navigate} />

  const lessonMatch = route.match(/^\/teacher\/lesson\/([^/]+)$/)
  if (lessonMatch) return <TeacherDashboard lessonId={lessonMatch[1]} navigate={navigate} />

  if (route === '/teacher/login') return <TeacherLoginPage navigate={navigate} />
  if (route === '/teacher' || route === '/teacher/') return <TeacherDashboard navigate={navigate} />
  if (route === '/student') return <StudentEntry navigate={navigate} />

  return <HomePage navigate={navigate} />
}
