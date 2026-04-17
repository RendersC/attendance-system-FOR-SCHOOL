import { useState, useEffect } from 'react'
import { ArrowLeft, UserCheck, Pencil, CheckCircle2, Home, User } from 'lucide-react'

function getFingerprint() {
  let fp = localStorage.getItem('qr_fp')
  if (!fp) { fp = crypto.randomUUID(); localStorage.setItem('qr_fp', fp) }
  return fp
}

export default function AttendPage({ lessonId, token, navigate }) {
  const [step, setStep] = useState(() => localStorage.getItem('student_name') ? 2 : 1)
  const [name, setName] = useState(localStorage.getItem('student_name') || '')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const [lessonName, setLessonName] = useState('')

  useEffect(() => {
    fetch(`/api/lessons/${lessonId}`)
      .then(r => r.json())
      .then(d => setLessonName(d.name || ''))
      .catch(() => {})
  }, [lessonId])

  const saveName = (e) => {
    e.preventDefault()
    if (!name.trim() || name.trim().length < 2) return
    localStorage.setItem('student_name', name.trim())
    setStep(2)
  }

  const submit = async () => {
    setStatus('loading')
    const res = await fetch(`/api/lessons/${lessonId}/attend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_name: name.trim(), fingerprint: getFingerprint(), token }),
    })
    const data = await res.json()
    if (res.ok) { setStatus('success'); setMessage(data.message) }
    else { setStatus('error'); setMessage(data.error) }
  }

  /* ── Success ── */
  if (status === 'success') {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-5" style={{ background: '#F3F0FF' }}>
        <div
          className="clay-card p-8 w-full max-w-sm text-center"
          style={{ borderColor: '#A7F3D0', boxShadow: '0 8px 0 #34D399, 0 16px 40px rgba(52,211,153,0.25)' }}
        >
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-5" style={{ background: '#A7F3D0', border: '3px solid #34D399', boxShadow: '0 5px 0 #34D399' }}>
            <CheckCircle2 size={36} strokeWidth={2} color="#065F46" />
          </div>
          <h2 className="heading text-2xl font-bold mb-1">{message}</h2>
          <p className="text-sm mb-2" style={{ color: '#64748B' }}>{lessonName}</p>
          <p className="heading font-bold text-lg mt-3" style={{ color: '#059669' }}>{name}</p>
          <button
            onClick={() => navigate('/')}
            className="clay-btn clay-btn-ghost mt-6"
            style={{ width: 'auto', margin: '24px auto 0', padding: '10px 24px' }}
          >
            <Home size={15} strokeWidth={2} /> На главную
          </button>
        </div>
      </div>
    )
  }

  /* ── Step 1: Enter name ── */
  if (step === 1) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-5" style={{ background: '#F3F0FF' }}>
        <div className="w-full max-w-sm">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-6 text-sm font-semibold cursor-pointer hover:opacity-70 transition-opacity" style={{ color: '#64748B' }}>
            <ArrowLeft size={16} strokeWidth={2.5} /> Назад
          </button>

          <div className="clay-card p-8" style={{ borderColor: '#34D399', boxShadow: '0 8px 0 #059669, 0 16px 40px rgba(52,211,153,0.18)' }}>
            <div className="flex flex-col items-center mb-8">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: '#34D399', border: '3px solid #059669', boxShadow: '0 4px 0 #059669' }}>
                <User size={28} strokeWidth={2} color="#2D1B69" />
              </div>
              <h2 className="heading text-2xl font-bold">Как тебя зовут?</h2>
              <p className="text-sm mt-1 text-center" style={{ color: '#64748B' }}>
                Имя сохранится для следующих уроков
              </p>
            </div>

            <form onSubmit={saveName} className="flex flex-col gap-4">
              <div>
                <label htmlFor="sname" className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#64748B' }}>Имя и фамилия</label>
                <input
                  id="sname"
                  className="clay-input"
                  placeholder="Иван Иванов"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoFocus
                  minLength={2}
                  required
                  autoComplete="name"
                />
              </div>
              <button type="submit" disabled={!name.trim() || name.trim().length < 2} className="clay-btn clay-btn-blue mt-1">
                Подтвердить →
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  /* ── Step 2: Confirm & submit ── */
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-5" style={{ background: '#F3F0FF' }}>
      <div className="w-full max-w-sm">
        <div className="clay-card p-8" style={{ borderColor: '#34D399', boxShadow: '0 8px 0 #059669, 0 16px 40px rgba(52,211,153,0.18)' }}>
          <div className="flex flex-col items-center mb-7">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: '#34D399', border: '3px solid #059669', boxShadow: '0 4px 0 #059669' }}>
              <UserCheck size={28} strokeWidth={2} color="#2D1B69" />
            </div>
            <p className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: '#64748B' }}>Отметить присутствие</p>
            <h2 className="heading text-xl font-bold text-center">{lessonName || '...'}</h2>
          </div>

          {/* Name confirm chip */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-2xl mb-5"
            style={{ background: '#F3F0FF', border: '3px solid #DDD6FE' }}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wide" style={{ color: '#64748B' }}>Ученик</p>
              <p className="font-bold heading text-lg" style={{ color: '#2D1B69' }}>{name}</p>
            </div>
            <button
              onClick={() => { setStep(1); setStatus('idle') }}
              className="flex items-center gap-1.5 text-xs font-bold cursor-pointer hover:opacity-70 transition-opacity py-1.5 px-3 rounded-xl"
              style={{ background: '#DDD6FE', color: '#64748B' }}
              aria-label="Изменить имя"
            >
              <Pencil size={12} strokeWidth={2.5} /> Изменить
            </button>
          </div>

          {status === 'error' && (
            <div role="alert" className="clay-badge clay-badge-red w-full justify-center py-3 text-sm mb-4" style={{ borderRadius: '14px' }}>
              {message}
            </div>
          )}

          <button
            onClick={submit}
            disabled={status === 'loading'}
            className="clay-btn clay-btn-blue"
          >
            {status === 'loading' ? 'Отправка...' : 'Отметиться ✓'}
          </button>
        </div>
      </div>
    </div>
  )
}
