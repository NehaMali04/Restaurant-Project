'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { api, AnalyticsResponse } from '../../../lib/api'
import StatCard from '../../../components/StatCard'
import FilterBar from '../../../components/FilterBar'
import TrendCharts from '../../../components/TrendCharts'

const DEFAULT_FILTERS = {
  date_from: '2025-06-22',
  date_to: '2025-06-28',
  amount_min: '',
  amount_max: '',
  hour_min: '',
  hour_max: '',
}

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    api.getRestaurantAnalytics(id, {
      date_from: filters.date_from,
      date_to: filters.date_to,
      amount_min: filters.amount_min || undefined,
      amount_max: filters.amount_max || undefined,
      hour_min: filters.hour_min || undefined,
      hour_max: filters.hour_max || undefined,
    })
      .then(setData)
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [id, filters])

  if (error) return (
    <div className="card text-center py-12" style={{ color: 'var(--text-muted)' }}>
      <p>{error}</p>
      <Link href="/" className="btn-primary mt-4 inline-block">← Back</Link>
    </div>
  )

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/" className="btn-secondary py-1.5 text-xs">← Back</Link>
        {data && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg"
              style={{ background: 'var(--teal)' }}>
              {data.restaurant.name[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>{data.restaurant.name}</h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {data.restaurant.cuisine} · {data.restaurant.location}
                {data.restaurant.rating && (
                  <span className="ml-2 badge" style={{ background: '#e8f4f2', color: 'var(--teal)' }}>
                    ⭐ {data.restaurant.rating}
                  </span>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <FilterBar filters={filters} onChange={setFilters} />

      {/* Summary Stats */}
      {loading
        ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card animate-pulse h-24" style={{ background: '#f0ebe0' }} />
            ))}
          </div>
        : data && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Orders" value={data.summary.total_orders} variant="teal" />
            <StatCard label="Total Revenue" value={`₹${data.summary.total_revenue.toLocaleString()}`} variant="teal" />
            <StatCard label="Avg Order Value" value={`₹${data.summary.avg_order_value}`} />
            <StatCard label="Days Tracked" value={data.daily_trends.length} sub="with orders" />
          </div>
        )}

      {/* Charts */}
      {!loading && data && data.daily_trends.length > 0 && (
        <TrendCharts data={data.daily_trends} />
      )}

      {!loading && data && data.daily_trends.length === 0 && (
        <div className="card text-center py-12" style={{ color: 'var(--text-muted)' }}>
          No orders found for the selected filters.
        </div>
      )}

      {/* Daily Breakdown Table */}
      {!loading && data && data.daily_trends.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <div className="px-5 py-4 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border)', background: '#faf7f2' }}>
            <div className="w-1 h-5 rounded" style={{ background: 'var(--teal)' }} />
            <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Daily Breakdown</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr>
                {['Date', 'Orders', 'Revenue', 'Avg Order Value', 'Peak Hour'].map(h => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.daily_trends.map((row, idx) => (
                <tr key={row.date} style={{ background: idx % 2 === 0 ? '#fff' : '#faf7f2' }}>
                  <td className="td font-medium" style={{ color: 'var(--teal)' }}>{row.date}</td>
                  <td className="td">{row.order_count}</td>
                  <td className="td font-bold" style={{ color: 'var(--coral)' }}>₹{row.revenue.toLocaleString()}</td>
                  <td className="td">₹{row.avg_order_value}</td>
                  <td className="td">
                    {row.peak_hour !== null
                      ? <span className="badge" style={{ background: '#ede9f5', color: '#6b5ea8' }}>
                          {row.peak_hour}:00
                        </span>
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
