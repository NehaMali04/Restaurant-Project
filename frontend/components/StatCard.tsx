interface Props {
  label: string
  value: string | number
  sub?: string
  variant?: 'teal' | 'default'
}

export default function StatCard({ label, value, sub, variant = 'default' }: Props) {
  if (variant === 'teal') {
    return (
      <div className="rounded-lg p-4 text-white" style={{ background: 'var(--teal)' }}>
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.75)' }}>
          {label}
        </p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        {sub && <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{sub}</p>}
      </div>
    )
  }
  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
        {label}
      </p>
      <p className="text-2xl font-bold mt-1" style={{ color: 'var(--teal)' }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  )
}
