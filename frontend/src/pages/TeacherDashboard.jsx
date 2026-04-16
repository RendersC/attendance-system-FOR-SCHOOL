import { useState, useEffect, useRef, useCallback } from 'react'
import { BookOpen, LogOut, ArrowLeft, Users, Clock, Power, Plus, RefreshCw, Maximize2, X, Copy, Check } from 'lucide-react'

function teacherHeaders() {
  return {
    'Content-Type': 'application/json',
    'X-Teacher-Password': localStorage.getItem('teacher_password') || '',
  }
}

/* ─── Fullscreen QR Modal ─── */
function QRFullscreen({ lessonId, lessonName, lessonCode, onClose }) {
  const [qrUrl, setQrUrl] = useState(`/api/lessons/${lessonId}/qr?t=${Date.now()}`)
  const [countdown, setCountdown] = useState(30 - (Math.floor(Date.now() / 1000) % 30))

  useEffect(() => {
    const refresh = () => setQrUrl(`/api/lessons/${lessonId}/qr?t=${Date.now()}`)
    const qrTimer = setInterval(refresh, 30000)
    const tick = () => setCountdown(30 - (Math.floor(Date.now() / 1000) % 30))
    const countTimer = setInterval(tick, 1000)
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => {
      clearInterval(qrTimer)
      clearInterval(countTimer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [lessonId, onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
      style={{ background: '#F3F0FF' }}
      role="dialog"
      aria-modal="true"
      aria-label="QR-код на весь экран"
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 clay-btn clay-btn-ghost"
        style={{ width: 'auto', padding: '10px', minHeight: '48px', borderRadius: '14px' }}
        aria-label="Закрыть полноэкранный режим"
      >
        <X size={22} strokeWidth={2.5} />
      </button>

      {/* Lesson info */}
      <div className="text-center mb-6">
        <p className="text-sm font-bold uppercase tracking-widest mb-1" style={{ color: '#64748B' }}>
          {lessonName}
        </p>
        <div className="clay-badge clay-badge-cream text-base font-mono font-bold mx-auto" style={{ display: 'inline-flex' }}>
          # {lessonCode}
        </div>
      </div>

      {/* QR */}
      <div
        className="clay-card p-5 mb-6"
        style={{ borderColor: '#A78BFA', boxShadow: '0 10px 0 #7C3AED, 0 20px 50px rgba(167,139,250,0.25)' }}
      >
        <img
          src={qrUrl}
          alt="QR-код для посещаемости"
          style={{ width: 'min(70vw, 420px)', height: 'min(70vw, 420px)', display: 'block' }}
          className="rounded-2xl"
        />
      </div>

      {/* Countdown */}
      <div className="clay-badge clay-badge-cream" style={{ padding: '10px 20px', fontSize: '1rem' }}>
        <Clock size={16} strokeWidth={2.5} />
        <span>Обновление через <strong style={{ color: '#2D1B69' }}>{countdown}с</strong></span>
      </div>

      <p className="text-xs mt-4 text-center" style={{ color: '#64748B' }}>
        Нажмите <kbd className="px-1.5 py-0.5 rounded" style={{ background: '#DDD6FE', fontFamily: 'monospace' }}>ESC</kbd> или кнопку × для выхода
      </p>
    </div>
  )
}

/* ─── Create Lesson Form ─── */
function CreateForm({ onCreated, navigate }) {
  const [form, setForm] = useState({ name: '', teacher: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: teacherHeaders(),
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (!res.ok) {
      if (res.status === 401) { navigate('/teacher/login'); return }
      const d = await res.json()
      setError(d.error || 'Ошибка создания')
      return
    }
    const data = await res.json()
    onCreated(data.id)
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6" style={{ background: '#F3F0FF' }}>
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-semibold cursor-pointer hover:opacity-70 transition-opacity"
            style={{ color: '#64748B' }}
          >
            <ArrowLeft size={16} strokeWidth={2.5} /> Главная
          </button>
          <button
            onClick={() => { localStorage.removeItem('teacher_password'); navigate('/') }}
            className="flex items-center gap-2 text-sm cursor-pointer hover:opacity-70"
            style={{ color: '#64748B' }}
          >
            <LogOut size={15} strokeWidth={2} /> Выйти
          </button>
        </div>

        <div
          className="clay-card p-8"
          style={{ borderColor: '#A78BFA', boxShadow: '0 8px 0 #7C3AED, 0 16px 40px rgba(167,139,250,0.18)' }}
        >
          <div className="flex flex-col items-center mb-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: '#A78BFA', border: '3px solid #7C3AED', boxShadow: '0 4px 0 #7C3AED' }}
            >
              <Plus size={28} strokeWidth={2.5} color="#2D1B69" />
            </div>
            <h2 className="heading text-2xl font-bold">Новый урок</h2>
            <p className="text-sm mt-1" style={{ color: '#64748B' }}>Создайте урок для генерации QR</p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="lname" className="text-xs font-bold uppercase tracking-wider" style={{ color: '#64748B' }}>
                Название урока
              </label>
              <input
                id="lname"
                className="clay-input"
                placeholder="Математика, 9А"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="tname" className="text-xs font-bold uppercase tracking-wider" style={{ color: '#64748B' }}>
                Учитель
              </label>
              <input
                id="tname"
                className="clay-input"
                placeholder="Иванова А.Б."
                value={form.teacher}
                onChange={e => setForm(f => ({ ...f, teacher: e.target.value }))}
                required
              />
            </div>

            {error && (
              <div role="alert" className="clay-badge clay-badge-red justify-center py-3 text-sm" style={{ borderRadius: '14px', width: '100%' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="clay-btn clay-btn-pink">
              {loading ? 'Создание...' : 'Создать урок'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ─── Active Lesson View ─── */
function LessonView({ lessonId, navigate }) {
  const [lesson, setLesson] = useState(null)
  const [qrUrl, setQrUrl] = useState(null)
  const [students, setStudents] = useState([])
  const [countdown, setCountdown] = useState(30)
  const [fullscreen, setFullscreen] = useState(false)
  const [copied, setCopied] = useState(false)
  const wsRef = useRef(null)

  useEffect(() => {
    loadLesson()
    return () => wsRef.current?.close()
  }, [lessonId])

  useEffect(() => {
    if (!lesson?.is_active) return
    refreshQR()
    const t = setInterval(refreshQR, 30000)
    return () => clearInterval(t)
  }, [lesson?.id, lesson?.is_active])

  useEffect(() => {
    if (!lesson?.is_active) return
    const tick = () => setCountdown(30 - (Math.floor(Date.now() / 1000) % 30))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [lesson?.is_active])

  const loadLesson = async () => {
    const res = await fetch(`/api/lessons/${lessonId}`)
    if (!res.ok) return
    const data = await res.json()
    setLesson(data)
    fetchAttendance()
    connectWS()
    if (data.is_active) setQrUrl(`/api/lessons/${lessonId}/qr?t=${Date.now()}`)
  }

  const fetchAttendance = async () => {
    const res = await fetch(`/api/lessons/${lessonId}/attendance`)
    const data = await res.json()
    setStudents(data.students || [])
  }

  const refreshQR = () => setQrUrl(`/api/lessons/${lessonId}/qr?t=${Date.now()}`)

  const connectWS = () => {
    wsRef.current?.close()
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${proto}://${window.location.host}/ws/${lessonId}`)
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setStudents(prev => [...prev, { name: msg.name, marked_at: new Date().toISOString() }])
    }
    wsRef.current = ws
  }

  const toggleLesson = async () => {
    const res = await fetch(`/api/lessons/${lessonId}/toggle`, { method: 'PUT', headers: teacherHeaders() })
    const data = await res.json()
    setLesson(prev => ({ ...prev, is_active: data.is_active }))
    if (!data.is_active) { setQrUrl(null); setFullscreen(false) }
    else refreshQR()
  }

  const copyCode = () => {
    navigator.clipboard.writeText(lessonId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const logout = () => { localStorage.removeItem('teacher_password'); navigate('/') }
  const handleCloseFullscreen = useCallback(() => setFullscreen(false), [])

  if (!lesson) {
    return (
      <div className="min-h-dvh flex items-center justify-center" style={{ background: '#F3F0FF' }}>
        <div className="flex items-center gap-3" style={{ color: '#64748B' }}>
          <RefreshCw size={20} className="animate-spin" />
          <span className="font-semibold">Загрузка...</span>
        </div>
      </div>
    )
  }

  return (
    <>
      {fullscreen && lesson.is_active && (
        <QRFullscreen
          lessonId={lessonId}
          lessonName={lesson.name}
          lessonCode={lessonId}
          onClose={handleCloseFullscreen}
        />
      )}

      <div className="min-h-dvh p-4 md:p-6" style={{ background: '#F3F0FF' }}>
        <div className="max-w-4xl mx-auto flex flex-col gap-4">

          {/* ── Header ── */}
          <div
            className="clay-card flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            style={{ borderColor: '#A78BFA', boxShadow: '0 5px 0 #7C3AED, 0 10px 24px rgba(167,139,250,0.15)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: '#A78BFA', border: '2px solid #7C3AED' }}
              >
                <BookOpen size={18} strokeWidth={2} color="#2D1B69" />
              </div>
              <div className="min-w-0">
                <p className="heading font-bold truncate leading-tight">{lesson.name}</p>
                <p className="text-xs" style={{ color: '#64748B' }}>{lesson.teacher}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className={`clay-badge ${lesson.is_active ? 'clay-badge-green' : 'clay-badge-red'}`}>
                <span className={`w-1.5 h-1.5 rounded-full inline-block ${lesson.is_active ? 'bg-green-600' : 'bg-red-500'}`} />
                {lesson.is_active ? 'Открыт' : 'Закрыт'}
              </span>
              <button
                onClick={toggleLesson}
                className={`clay-btn ${lesson.is_active ? 'clay-btn-ghost' : 'clay-btn-pink'}`}
                style={{ width: 'auto', padding: '8px 14px', minHeight: '40px', fontSize: '0.85rem' }}
                aria-label={lesson.is_active ? 'Закрыть урок' : 'Открыть урок'}
              >
                <Power size={14} strokeWidth={2.5} />
                {lesson.is_active ? 'Закрыть' : 'Открыть'}
              </button>
              <button
                onClick={logout}
                className="clay-btn clay-btn-ghost"
                style={{ width: 'auto', padding: '8px 14px', minHeight: '40px', fontSize: '0.85rem' }}
                aria-label="Выйти"
              >
                <LogOut size={14} strokeWidth={2} /> Выйти
              </button>
            </div>
          </div>

          {/* ── Lesson code chip ── */}
          <div className="flex items-center justify-center gap-3">
            <span className="text-sm font-semibold" style={{ color: '#64748B' }}>Код для ручного входа:</span>
            <button
              onClick={copyCode}
              className="clay-badge clay-badge-cream flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              style={{ padding: '7px 16px', fontSize: '1rem', fontFamily: 'monospace', fontWeight: '800', letterSpacing: '0.1em' }}
              aria-label="Скопировать код урока"
            >
              {lessonId}
              {copied
                ? <Check size={14} strokeWidth={2.5} color="#059669" />
                : <Copy size={14} strokeWidth={2} color="#64748B" />
              }
            </button>
          </div>

          {/* ── Main Grid ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* QR Card */}
            <div
              className="clay-card p-6"
              style={{ borderColor: '#A78BFA', boxShadow: '0 6px 0 #7C3AED, 0 12px 30px rgba(167,139,250,0.12)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="heading font-bold">QR-код урока</h3>
                <div className="flex items-center gap-2">
                  {lesson.is_active && (
                    <span className="clay-badge clay-badge-cream">
                      <Clock size={12} strokeWidth={2.5} />
                      <span className="font-mono font-bold" style={{ color: '#2D1B69' }}>{countdown}с</span>
                    </span>
                  )}
                  {lesson.is_active && qrUrl && (
                    <button
                      onClick={() => setFullscreen(true)}
                      className="clay-btn clay-btn-pink"
                      style={{ width: 'auto', padding: '7px 12px', minHeight: '36px', fontSize: '0.8rem' }}
                      aria-label="Открыть QR на весь экран"
                      title="На весь экран"
                    >
                      <Maximize2 size={14} strokeWidth={2.5} />
                      Во весь экран
                    </button>
                  )}
                </div>
              </div>

              {lesson.is_active && qrUrl ? (
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => setFullscreen(true)}
                    className="rounded-3xl p-4 cursor-pointer transition-transform hover:scale-105 active:scale-100"
                    style={{ background: '#F3F0FF', border: '3px solid #DDD6FE', display: 'block' }}
                    aria-label="Нажмите чтобы открыть QR на весь экран"
                    title="Нажмите для полноэкранного режима"
                  >
                    <img
                      src={qrUrl}
                      alt="QR-код для отметки посещаемости"
                      width={200}
                      height={200}
                      className="rounded-2xl block"
                    />
                  </button>
                  <p className="text-xs text-center mt-3 font-semibold" style={{ color: '#64748B' }}>
                    Нажмите на QR для полноэкранного режима
                  </p>
                  <p className="text-xs text-center mt-1" style={{ color: '#7C3AED' }}>
                    Код обновляется каждые 30 секунд
                  </p>
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center rounded-3xl"
                  style={{ height: '220px', background: '#F3F0FF', border: '3px dashed #DDD6FE' }}
                >
                  <Power size={32} strokeWidth={1.5} color="#94A3B8" />
                  <p className="text-sm mt-3 font-semibold" style={{ color: '#94A3B8' }}>
                    {lesson.is_active ? 'Загрузка...' : 'Урок завершён'}
                  </p>
                </div>
              )}
            </div>

            {/* Attendance Card */}
            <div
              className="clay-card p-6"
              style={{ borderColor: '#34D399', boxShadow: '0 6px 0 #059669, 0 12px 30px rgba(52,211,153,0.12)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="heading font-bold flex items-center gap-2">
                  <Users size={18} strokeWidth={2} /> Присутствуют
                </h3>
                <span
                  className="heading text-2xl font-extrabold px-4 py-1 rounded-2xl"
                  style={{ background: '#34D399', border: '2px solid #059669', color: '#2D1B69' }}
                >
                  {students.length}
                </span>
              </div>

              <div className="flex flex-col gap-2 overflow-y-auto" style={{ maxHeight: '300px' }}>
                {students.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12" style={{ color: '#94A3B8' }}>
                    <Users size={40} strokeWidth={1.2} />
                    <p className="text-sm mt-3 font-semibold">Ждём учеников...</p>
                    <p className="text-xs mt-1">Они появятся после сканирования QR</p>
                  </div>
                ) : (
                  students.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-4 py-2.5 rounded-2xl"
                      style={{ background: '#F3F0FF', border: '2px solid #DDD6FE' }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ background: '#34D399', border: '2px solid #059669', color: '#2D1B69' }}
                        >
                          {i + 1}
                        </div>
                        <span className="font-semibold text-sm" style={{ color: '#2D1B69' }}>{s.name}</span>
                      </div>
                      <span className="text-xs font-mono font-semibold ml-2 shrink-0" style={{ color: '#64748B' }}>
                        {new Date(s.marked_at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default function TeacherDashboard({ lessonId, navigate }) {
  const [activeLesson, setActiveLesson] = useState(lessonId || null)

  useEffect(() => {
    if (!localStorage.getItem('teacher_password')) navigate('/teacher/login')
  }, [])

  const handleCreated = (id) => {
    window.history.pushState({}, '', `/teacher/lesson/${id}`)
    setActiveLesson(id)
  }

  if (activeLesson) return <LessonView lessonId={activeLesson} navigate={navigate} />
  return <CreateForm onCreated={handleCreated} navigate={navigate} />
}
