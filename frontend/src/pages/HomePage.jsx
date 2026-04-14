import { GraduationCap, Backpack, QrCode } from 'lucide-react'

function RoleCard({ icon: Icon, title, description, btnLabel, btnClass, onClick, borderColor, shadowColor }) {
  return (
    <button
      onClick={onClick}
      className="clay-card flex flex-col items-center gap-5 p-8 cursor-pointer text-left w-full"
      style={{
        borderColor,
        boxShadow: `0 8px 0 ${shadowColor}, 0 16px 40px rgba(45,27,105,0.08)`,
        transition: 'transform 150ms ease-out, box-shadow 150ms ease-out',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = `0 12px 0 ${shadowColor}, 0 20px 48px rgba(45,27,105,0.12)`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = `0 8px 0 ${shadowColor}, 0 16px 40px rgba(45,27,105,0.08)`
      }}
      aria-label={title}
    >
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{ background: borderColor, border: `3px solid ${shadowColor}` }}
      >
        <Icon size={36} strokeWidth={2} color="#2D1B69" />
      </div>

      <div className="text-center">
        <h2 className="heading text-2xl font-bold mb-1">{title}</h2>
        <p className="text-sm leading-relaxed" style={{ color: '#64748B' }}>{description}</p>
      </div>

      <div className={`clay-btn ${btnClass} w-full`} aria-hidden="true">
        {btnLabel}
      </div>
    </button>
  )
}

export default function HomePage({ navigate }) {
  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center p-5"
      style={{ background: '#F3F0FF' }}
    >
      {/* Logo */}
      <div className="flex flex-col items-center mb-10">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: '#FFF',
            border: '3px solid #DDD6FE',
            boxShadow: '0 5px 0 #C4B5FD',
          }}
        >
          <QrCode size={30} strokeWidth={2} color="#2D1B69" />
        </div>
        <h1 className="heading text-4xl font-extrabold tracking-tight">QR Attend</h1>
        <p className="text-sm mt-1" style={{ color: '#64748B' }}>Умная система посещаемости</p>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
        <RoleCard
          icon={GraduationCap}
          title="Я учитель"
          description="Создайте урок и покажите QR ученикам"
          btnLabel="Войти →"
          btnClass="clay-btn-pink"
          onClick={() => navigate('/teacher/login')}
          borderColor="#A78BFA"
          shadowColor="#7C3AED"
        />
        <RoleCard
          icon={Backpack}
          title="Я ученик"
          description="Отметьтесь присутствующим на уроке"
          btnLabel="Войти →"
          btnClass="clay-btn-blue"
          onClick={() => navigate('/student')}
          borderColor="#34D399"
          shadowColor="#059669"
        />
      </div>
    </div>
  )
}
