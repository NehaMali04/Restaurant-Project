'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { api, Restaurant } from '../lib/api'

const CUISINES = ['All', 'North Indian', 'Japanese', 'Italian', 'American']
const SORT_OPTIONS = [
  { label: 'Name', value: 'name' },
  { label: 'Rating', value: 'rating' },
  { label: 'Revenue', value: 'total_revenue' },
  { label: 'Orders', value: 'total_orders' },
]

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [meta, setMeta] = useState({ total: 0, page: 1, last_page: 1 })
  const [search, setSearch] = useState('')
  const [cuisine, setCuisine] = useState('All')
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api.getRestaurants({
      search: search || undefined,
      cuisine: cuisine !== 'All' ? cuisine : undefined,
      sort_by: sortBy,
      sort_dir: sortDir,
      page,
      per_page: 10,
    })
      .then(r => { setRestaurants(r.data); setMeta(r.meta) })
      .catch(e => console.error('Failed to load restaurants:', e))
      .finally(() => setLoading(false))
  }, [search, cuisine, sortBy, sortDir, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [search, cuisine, sortBy, sortDir])

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('asc') }
  }

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1 h-6 rounded" style={{ background: 'var(--teal)' }} />
        <h2 className="section-title mb-0">Restaurant Overview</h2>
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap gap-3 items-center mb-4"
        style={{ background: '#faf7f2', borderLeft: '3px solid var(--teal)' }}>
        <input
          className="input flex-1 min-w-48"
          placeholder="🔍  Search by name, cuisine, location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input" value={cuisine} onChange={e => setCuisine(e.target.value)}>
          {CUISINES.map(c => <option key={c}>{c}</option>)}
        </select>
        <div className="flex gap-2 flex-wrap">
          {SORT_OPTIONS.map(o => (
            <button
              key={o.value}
              onClick={() => toggleSort(o.value)}
              className="text-xs px-3 py-1.5 rounded border font-medium transition-colors"
              style={sortBy === o.value
                ? { background: 'var(--teal)', color: '#fff', borderColor: 'var(--teal)' }
                : { background: '#fff', color: 'var(--text-muted)', borderColor: 'var(--border)' }
              }
            >
              {o.label} {sortBy === o.value ? (sortDir === 'asc' ? '↑' : '↓') : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {['Restaurant', 'Cuisine', 'Location', 'Rating', 'Orders', 'Revenue', 'AOV', ''].map(h => (
                <th key={h} className="th">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="td">
                        <div className="h-4 rounded animate-pulse" style={{ background: '#f0ebe0' }} />
                      </td>
                    ))}
                  </tr>
                ))
              : restaurants.map((r, idx) => (
                  <tr key={r.id}
                    style={{ background: idx % 2 === 0 ? '#fff' : '#faf7f2' }}
                    className="hover:opacity-90 transition-opacity">
                    <td className="td font-semibold" style={{ color: 'var(--teal)' }}>{r.name}</td>
                    <td className="td" style={{ color: 'var(--text-muted)' }}>{r.cuisine}</td>
                    <td className="td" style={{ color: 'var(--text-muted)' }}>{r.location}</td>
                    <td className="td">
                      <span className="badge" style={{ background: '#e8f4f2', color: 'var(--teal)' }}>
                        ⭐ {r.rating}
                      </span>
                    </td>
                    <td className="td font-medium">{r.total_orders?.toLocaleString()}</td>
                    <td className="td font-bold" style={{ color: 'var(--coral)' }}>
                      ₹{r.total_revenue?.toLocaleString()}
                    </td>
                    <td className="td" style={{ color: 'var(--text)' }}>₹{r.avg_order_value}</td>
                    <td className="td">
                      <Link href={`/restaurants/${r.id}`}
                        className="btn-primary text-xs py-1.5 px-3 inline-block rounded">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
        <span>{meta.total} restaurants</span>
        <div className="flex gap-2 items-center">
          <button className="btn-secondary py-1.5" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            ← Prev
          </button>
          <span className="px-3 py-1.5 text-xs font-medium"
            style={{ color: 'var(--teal)' }}>
            {page} / {meta.last_page}
          </span>
          <button className="btn-secondary py-1.5" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>
            Next →
          </button>
        </div>
      </div>
    </section>
  )
}
