'use client'

import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell
} from 'recharts'
import type { DailyTrend } from '../lib/api'

interface Props { data: DailyTrend[] }

const TEAL = '#1a7a6e'
const CORAL = '#c0614a'
const GOLD = '#c8a84b'
const PURPLE = '#6b5ea8'
const fmt = (d: string) => d.slice(5)

const tooltipStyle = {
  backgroundColor: '#fff',
  border: '1px solid #e0d8cc',
  borderRadius: 6,
  fontSize: 12,
}

export default function TrendCharts({ data }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      {/* Daily Orders */}
      <div className="card">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--teal)' }}>
          📦 Daily Order Count
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 11, fill: '#6b6b6b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#6b6b6b' }} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v, 'Orders']} labelFormatter={fmt} />
            <Bar dataKey="order_count" name="Orders" radius={[3, 3, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={i % 2 === 0 ? TEAL : CORAL} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Daily Revenue */}
      <div className="card">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--teal)' }}>
          💰 Daily Revenue (₹)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 11, fill: '#6b6b6b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#6b6b6b' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`₹${v.toLocaleString()}`, 'Revenue']} labelFormatter={fmt} />
            <Bar dataKey="revenue" name="Revenue" radius={[3, 3, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={i % 2 === 0 ? CORAL : TEAL} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Avg Order Value */}
      <div className="card">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--teal)' }}>
          📊 Avg Order Value (₹)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 11, fill: '#6b6b6b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#6b6b6b' }} tickFormatter={v => `₹${v}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`₹${v.toFixed(2)}`, 'AOV']} labelFormatter={fmt} />
            <Line type="monotone" dataKey="avg_order_value" stroke={GOLD} strokeWidth={2.5}
              dot={{ r: 4, fill: GOLD, stroke: '#fff', strokeWidth: 2 }} name="AOV" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Peak Hour */}
      <div className="card">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--teal)' }}>
          ⏰ Peak Order Hour
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
            <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 11, fill: '#6b6b6b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#6b6b6b' }} domain={[0, 23]} tickFormatter={v => `${v}:00`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}:00`, 'Peak Hour']} labelFormatter={fmt} />
            <Bar dataKey="peak_hour" name="Peak Hour" radius={[3, 3, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={PURPLE} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
