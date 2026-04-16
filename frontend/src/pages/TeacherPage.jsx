import { useState, useEffect, useRef } from 'react'

export default function TeacherPage({ lessonId, navigate }) {
  const [form, setForm] = useState({ name: '', teacher: '' })
  const [lesson, setLesson] = useState(null)
  const [qrUrl, setQrUrl] = useState(null)
  const [students, setStudents] = useState([])
  const [countdown, setCountdown] = useState(30)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const wsRef = useRef(null)

  useEffect(() => {
    if (lessonId) loadLesson(lessonId)
    return () => wsRef.current?.close()
  }, [lessonId])

  useEffect(() => {
    if (!lesson?.is_active) return
    refreshQR()
    const interval = setInterval(refreshQR, 30000)
    return () => clearInterval(interval)
  }, [lesson?.id, lesson?.is_active])

  useEffect(() => {
    if (!lesson?.is_active) return
    setCountdown(30 - (Math.floor(Date.now() / 1000) % 30))
    const timer = setInterval(() => {
      setCountdown(30 - (Math.floor(Date.now() / 1000) % 30))
    }, 1000)
    return () => clearInterval(timer)
  }, [lesson?.is_active])

  const loadLesson = async (id) => {
    const res = await fetch(`/api/lessons/${id}`)
    if (!res.ok) return
    const data = await res.json()
    setLesson(data)
    loadAttendance(id)
    connectWS(id)
    refreshQR(id)
  }

  const loadAttendance = async (id) => {
    const res = await fetch(`/api/lessons/${id}/attendance`)
    const data = await res.json()
    setStudents(data.students || [])
  }

  const refreshQR = (id) => {
    const lid = id || lessonId || lesson?.id
    if (!lid) return
    setQrUrl(`/api/lessons/${lid}/qr?t=${Date.now()}`)
  }

  const connectWS = (id) => {
    wsRef.current?.close()
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws/${id}`)
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setStudents(prev => [...prev, { name: msg.name, marked_at: new Date().toISOString() }])
    }
    wsRef.current = ws
  }

  const createLesson = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (!res.ok) { setError('Ошибка создания'); return }
    const data = await res.json()
    navigate(`/lesson/${data.id}`)
    loadLesson(data.id)
  }

  const toggleLesson = async () => {
    const res = await fetch(`/api/lessons/${lesson.id}/toggle`, { method: 'PUT' })
    const data = await res.json()
    setLesson(prev => ({ ...prev, is_active: data.is_active }))
    if (!data.is_active) setQrUrl(null)
    else refreshQR(lesson.id)
  }

  if (!lesson && !lessonId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center">
            <div className="text-4xl font-bold tracking-tight text-white mb-2">QR Attend</div>
            <p className="text-zinc-500 text-sm">Система умной посещаемости</p>
          </div>

          <form onSubmit={createLesson} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-widest">Название урока</label>
              <input
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
                placeholder="Математика, 9А"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-widest">Учитель</label>
              <input
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
                placeholder="Иванова А.Б."
                value={form.teacher}
                onChange={e => setForm(f => ({ ...f, teacher: e.target.value }))}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-medium rounded-lg py-3 hover:bg-zinc-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loading ? 'Создание...' : 'Создать урок'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">{lesson?.name || '...'}</h1>
          <p className="text-zinc-500 text-sm">{lesson?.teacher} · Код: <span className="font-mono text-zinc-400">{lesson?.id}</span></p>
        </div>
        <button
          onClick={toggleLesson}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            lesson?.is_active
              ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
          }`}
        >
          {lesson?.is_active ? 'Завершить урок' : 'Открыть урок'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* QR Block */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-zinc-500 uppercase tracking-widest">QR-код</span>
            {lesson?.is_active && (
              <span className="text-xs text-zinc-500 font-mono">
                обновится через <span className="text-white">{countdown}с</span>
              </span>
            )}
          </div>

          {lesson?.is_active && qrUrl ? (
            <div className="flex flex-col items-center">
              <div className="bg-white rounded-xl p-3">
                <img src={qrUrl} alt="QR Code" className="w-48 h-48" />
              </div>
              <p className="text-zinc-600 text-xs mt-3 text-center">
                Ученики сканируют камерой телефона
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-zinc-700 text-sm">
              {lesson?.is_active ? 'Загрузка QR...' : 'Урок завершён'}
            </div>
          )}
        </div>

        {/* Attendance Block */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-zinc-500 uppercase tracking-widest">Присутствуют</span>
            <span className="text-white font-bold text-lg">{students.length}</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {students.length === 0 ? (
              <p className="text-zinc-700 text-sm text-center py-8">Пока никто не отметился</p>
            ) : (
              students.map((s, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs text-zinc-400">
                      {i + 1}
                    </div>
                    <span className="text-white text-sm">{s.name}</span>
                  </div>
                  <span className="text-zinc-600 text-xs font-mono">
                    {new Date(s.marked_at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
