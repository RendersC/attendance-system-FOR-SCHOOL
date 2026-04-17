import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Hash, ScanLine, X, AlertCircle } from 'lucide-react'

/* ─── QR Camera Scanner ─── */
function QrScanner({ onScan, onClose }) {
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const scannerRef = useRef(null)
  const containerId = 'qr-scanner-container'

  useEffect(() => {
    let scanner = null

    const start = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode')
        scanner = new Html5Qrcode(containerId)
        scannerRef.current = scanner

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 12, qrbox: { width: 240, height: 240 }, aspectRatio: 1.0 },
          (text) => {
            // Parse URL: http://host/attend/:id/:token
            try {
              const url = new URL(text)
              const match = url.pathname.match(/^\/attend\/([^/]+)\/([^/]+)$/)
              if (match) {
                scanner.stop().catch(() => {})
                onScan(match[1], match[2])
              } else {
                setError('QR не от этого приложения. Попробуйте снова.')
                setTimeout(() => setError(''), 2000)
              }
            } catch {
              setError('Не удалось распознать QR-код.')
              setTimeout(() => setError(''), 2000)
            }
          }
        )
        setReady(true)
      } catch (err) {
        if (err?.message?.includes('Permission')) {
          setError('Нет доступа к камере. Разрешите доступ в настройках браузера.')
        } else {
          setError('Не удалось запустить камеру: ' + (err?.message || 'неизвестная ошибка'))
        }
      }
    }

    start()

    return () => {
      scannerRef.current?.stop().catch(() => {})
    }
  }, [])

  const handleClose = () => {
    scannerRef.current?.stop().catch(() => {})
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: '#F3F0FF' }}
      role="dialog"
      aria-modal="true"
      aria-label="Сканер QR-кода"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div>
          <h2 className="heading text-xl font-bold">Сканировать QR</h2>
          <p className="text-sm" style={{ color: '#64748B' }}>Наведите камеру на QR учителя</p>
        </div>
        <button
          onClick={handleClose}
          className="clay-btn clay-btn-ghost"
          style={{ width: '44px', minHeight: '44px', padding: '0', borderRadius: '14px', flexShrink: 0 }}
          aria-label="Закрыть сканер"
        >
          <X size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Scanner area */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 pb-6 gap-4">
        <div
          className="clay-card overflow-hidden w-full max-w-sm"
          style={{
            borderColor: '#34D399',
            boxShadow: '0 8px 0 #059669, 0 16px 40px rgba(52,211,153,0.2)',
            position: 'relative',
          }}
        >
          {/* Actual scanner element — html5-qrcode renders video inside here */}
          <div
            id={containerId}
            style={{ width: '100%', minHeight: '300px', borderRadius: '21px', overflow: 'hidden' }}
          />

          {/* Overlay frame when ready */}
          {ready && (
            <div
              className="absolute inset-0 pointer-events-none flex items-center justify-center"
              style={{ borderRadius: '21px' }}
            >
              <div
                style={{
                  width: '200px',
                  height: '200px',
                  border: '3px solid #34D399',
                  borderRadius: '20px',
                  boxShadow: '0 0 0 2000px rgba(243,240,255,0.35)',
                }}
              />
            </div>
          )}

          {/* Loading state */}
          {!ready && !error && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              style={{ background: '#F3F0FF', borderRadius: '21px' }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center animate-pulse"
                style={{ background: '#34D399', border: '3px solid #059669' }}
              >
                <ScanLine size={26} strokeWidth={2} color="#2D1B69" />
              </div>
              <p className="text-sm font-semibold" style={{ color: '#64748B' }}>Запуск камеры...</p>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div
            className="clay-card flex items-center gap-3 px-4 py-3 w-full max-w-sm"
            style={{ borderColor: '#FCA5A5', boxShadow: '0 4px 0 #FCA5A5' }}
            role="alert"
          >
            <AlertCircle size={18} strokeWidth={2} color="#DC2626" style={{ flexShrink: 0 }} />
            <p className="text-sm font-semibold" style={{ color: '#DC2626' }}>{error}</p>
          </div>
        )}

        <p className="text-xs text-center" style={{ color: '#64748B' }}>
          QR-код меняется каждые 30 секунд — сканируйте быстро
        </p>
      </div>
    </div>
  )
}

/* ─── Main Student Entry ─── */
export default function StudentEntry({ navigate }) {
  const [mode, setMode] = useState('options') // 'options' | 'scan' | 'manual'
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleScanSuccess = (lessonId, token) => {
    navigate(`/attend/${lessonId}/${token}`)
  }

  const submitCode = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const id = code.trim().toLowerCase()

    const [lessonRes, tokenRes] = await Promise.all([
      fetch(`/api/lessons/${id}`),
      fetch(`/api/lessons/${id}/token`),
    ])
    setLoading(false)

    if (!lessonRes.ok) { setError('Урок не найден. Проверьте код.'); return }
    const lesson = await lessonRes.json()
    if (!lesson.is_active) { setError('Этот урок уже завершён.'); return }
    if (!tokenRes.ok) { setError('Не удалось получить данные урока.'); return }
    const tokenData = await tokenRes.json()
    navigate(`/attend/${id}/${tokenData.token}`)
  }

  if (mode === 'scan') {
    return <QrScanner onScan={handleScanSuccess} onClose={() => setMode('options')} />
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6" style={{ background: '#F3F0FF' }}>
      <div className="w-full max-w-sm flex flex-col gap-4">

        {/* Back */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-semibold cursor-pointer hover:opacity-70 transition-opacity self-start"
          style={{ color: '#64748B' }}
        >
          <ArrowLeft size={16} strokeWidth={2.5} /> Назад
        </button>

        {/* Header */}
        <div className="text-center mb-2">
          <h2 className="heading text-2xl font-bold">Как хочешь отметиться?</h2>
          <p className="text-sm mt-1" style={{ color: '#64748B' }}>Выбери удобный способ</p>
        </div>

        {/* Scan button */}
        <button
          onClick={() => setMode('scan')}
          className="clay-card flex flex-col items-center gap-4 py-7 px-6 cursor-pointer text-left w-full transition-transform hover:-translate-y-1 active:translate-y-1"
          style={{
            borderColor: '#34D399',
            boxShadow: '0 8px 0 #059669, 0 16px 40px rgba(52,211,153,0.2)',
          }}
          aria-label="Сканировать QR-код с камеры"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: '#34D399', border: '3px solid #059669', boxShadow: '0 4px 0 #059669' }}
          >
            <ScanLine size={30} strokeWidth={2} color="#2D1B69" />
          </div>
          <div className="text-center">
            <p className="heading font-bold text-lg">Сканировать QR</p>
            <p className="text-sm mt-0.5" style={{ color: '#64748B' }}>Открыть камеру и навести на QR учителя</p>
          </div>
          <div className="clay-btn clay-btn-blue w-full" aria-hidden="true">
            Открыть камеру →
          </div>
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: '#DDD6FE' }} />
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>или</span>
          <div className="flex-1 h-px" style={{ background: '#DDD6FE' }} />
        </div>

        {/* Manual code card */}
        <div
          className="clay-card p-6"
          style={{ borderColor: '#A78BFA', boxShadow: '0 6px 0 #7C3AED, 0 12px 30px rgba(167,139,250,0.15)' }}
        >
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: '#A78BFA', border: '2px solid #7C3AED' }}
            >
              <Hash size={18} strokeWidth={2.5} color="#2D1B69" />
            </div>
            <div>
              <p className="heading font-bold">Ввести код</p>
              <p className="text-xs" style={{ color: '#64748B' }}>Учитель покажет код на доске</p>
            </div>
          </div>

          <form onSubmit={submitCode} className="flex flex-col gap-3">
            <input
              className="clay-input text-center font-mono font-bold"
              style={{ fontSize: '1.4rem', letterSpacing: '0.15em', borderColor: '#A78BFA' }}
              placeholder="ab1c2d3e"
              value={code}
              onChange={e => setCode(e.target.value.toLowerCase())}
              maxLength={8}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Код урока"
              aria-describedby={error ? 'code-error' : undefined}
            />
            {error && (
              <div id="code-error" role="alert" className="clay-badge clay-badge-red justify-center py-3 text-sm" style={{ borderRadius: '14px', width: '100%' }}>
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading || code.trim().length < 4}
              className="clay-btn clay-btn-pink"
            >
              {loading ? 'Проверка...' : 'Далее →'}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
