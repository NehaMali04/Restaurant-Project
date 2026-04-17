'use client'

interface Filters {
  date_from: string
  date_to: string
  amount_min: string
  amount_max: string
  hour_min: string
  hour_max: string
}

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  showAmountHour?: boolean
}

export default function FilterBar({ filters, onChange, showAmountHour = true }: Props) {
  const set = (key: keyof Filters, val: string) => onChange({ ...filters, [key]: val })

  return (
    <div className="card flex flex-wrap gap-4 items-end"
      style={{ background: '#faf7f2', borderLeft: '3px solid var(--teal)' }}>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>From Date</label>
        <input type="date" className="input" value={filters.date_from}
          onChange={e => set('date_from', e.target.value)} />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>To Date</label>
        <input type="date" className="input" value={filters.date_to}
          onChange={e => set('date_to', e.target.value)} />
      </div>
      {showAmountHour && (
        <>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>Min Amount (₹)</label>
            <input type="number" className="input w-28" placeholder="0" value={filters.amount_min}
              onChange={e => set('amount_min', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>Max Amount (₹)</label>
            <input type="number" className="input w-28" placeholder="9999" value={filters.amount_max}
              onChange={e => set('amount_max', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>Hour From</label>
            <input type="number" min={0} max={23} className="input w-20" placeholder="0" value={filters.hour_min}
              onChange={e => set('hour_min', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--teal)' }}>Hour To</label>
            <input type="number" min={0} max={23} className="input w-20" placeholder="23" value={filters.hour_max}
              onChange={e => set('hour_max', e.target.value)} />
          </div>
        </>
      )}
    </div>
  )
}
