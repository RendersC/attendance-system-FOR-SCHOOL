import { useState } from 'react'
import { ArrowLeft, Lock, Eye, EyeOff, GraduationCap } from 'lucide-react'

export default function TeacherLoginPage({ navigate }) {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    setLoading(false)
    if (res.ok) {
      localStorage.setItem('teacher_password', password)
      navigate('/teacher')
    } else {
      const d = await res.json()
      setError(d.error || 'Неверный пароль')
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-5" style={{ background: '#F3F0FF' }}>
      <div className="w-full max-w-sm">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 mb-6 text-sm font-semibold cursor-pointer hover:opacity-70 transition-opacity"
          style={{ color: '#64748B' }}
          aria-label="Назад на главную"
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          Назад
        </button>

        <div className="clay-card p-8" style={{ borderColor: '#A78BFA', boxShadow: '0 8px 0 #7C3AED, 0 16px 40px rgba(167,139,250,0.18)' }}>
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: '#A78BFA', border: '3px solid #7C3AED', boxShadow: '0 4px 0 #7C3AED' }}
            >
              <GraduationCap size={28} strokeWidth={2} color="#2D1B69" />
            </div>
            <h2 className="heading text-2xl font-bold">Вход для учителя</h2>
            <p className="text-sm mt-1" style={{ color: '#64748B' }}>Введите пароль администратора</p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4">
            {/* Password field */}
            <div>
              <label htmlFor="pwd" className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: '#64748B' }}>
                Пароль
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Lock size={16} strokeWidth={2} color="#64748B" />
                </div>
                <input
                  id="pwd"
                  type={show ? 'text' : 'password'}
                  className="clay-input"
                  style={{ paddingLeft: '44px', paddingRight: '50px' }}
                  placeholder="Введите пароль"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoFocus
                  autoComplete="current-password"
                  required
                  aria-describedby={error ? 'pwd-error' : undefined}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-70 transition-opacity"
                  onClick={() => setShow(s => !s)}
                  aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {show
                    ? <EyeOff size={16} strokeWidth={2} color="#64748B" />
                    : <Eye size={16} strokeWidth={2} color="#64748B" />
                  }
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                id="pwd-error"
                role="alert"
                className="clay-badge clay-badge-red w-full justify-center py-3 rounded-2xl text-sm"
                style={{ borderRadius: '14px' }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="clay-btn clay-btn-pink mt-1"
            >
              {loading ? 'Проверка...' : 'Войти'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
