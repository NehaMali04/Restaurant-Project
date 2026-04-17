'use client'

import { useEffect, useState } from 'react'
import { api, TopRestaurant } from '../lib/api'
import FilterBar from './FilterBar'

const DEFAULT_FILTERS = {
  date_from: '2025-06-22',
  date_to: '2025-06-28',
  amount_min: '',
  amount_max: '',
  hour_min: '',
  hour_max: '',
}

const MEDALS = ['🥇', '🥈', '🥉']
const COLORS = ['var(--teal)', '#c8a84b', 'var(--coral)']

export default function TopRestaurantsWidget() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [data, setData] = useState<TopRestaurant[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.getTopRestaurants({
      date_from: filters.date_from,
      date_to: filters.date_to,
      amount_min: filters.amount_min || undefined,
      amount_max: filters.amount_max || undefined,
      hour_min: filters.hour_min || undefined,
      hour_max: filters.hour_max || undefined,
    })
      .then(r => setData(r.data))
      .catch(e => console.error('Failed to load top restaurants:', e))
      .finally(() => setLoading(false))
  }, [filters])

  return (
    <section>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1 h-6 rounded" style={{ background: 'var(--teal)' }} />
        <h2 className="section-title mb-0">Top 3 Restaurants by Revenue</h2>
      </div>

      <FilterBar filters={filters} onChange={setFilters} showAmountHour />

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-36" style={{ background: '#f0ebe0' }} />
            ))
          : data.map((item, i) => (
              <div key={item.restaurant.id} className="card relative overflow-hidden">
                {/* Colored top bar */}
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t" style={{ background: COLORS[i] }} />
                <div className="flex items-start gap-3 mt-1">
                  <span className="text-2xl">{MEDALS[i]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate" style={{ color: 'var(--text)' }}>
                      {item.restaurant.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.restaurant.cuisine} · {item.restaurant.location}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="text-center">
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Revenue</p>
                    <p className="font-bold text-sm" style={{ color: COLORS[i] }}>
                      ₹{item.revenue.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Orders</p>
                    <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>{item.order_count}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AOV</p>
                    <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>₹{item.avg_order_value}</p>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </section>
  )
}
