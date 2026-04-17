// Lightweight mock API server — replaces Laravel for local dev without PHP
const http = require('http')
const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, '..', 'backend', 'storage', 'data')

function loadData() {
  const restaurants = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'restaurants.json'), 'utf8'))
  const rawOrders = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'orders.json'), 'utf8'))

  // Normalize orders to internal format
  const orders = rawOrders.map(o => {
    const dt = new Date(o.order_time)
    return {
      id: String(o.id),
      restaurant_id: String(o.restaurant_id),
      date: dt.toISOString().split('T')[0],
      hour: dt.getHours(),
      time: dt.toTimeString().slice(0, 5),
      amount: o.order_amount,
      status: 'completed',
      items_count: o.items_count || 1,
      order_time: o.order_time,
      order_amount: o.order_amount,
    }
  })

  return { restaurants, orders }
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Content-Type', 'application/json')
}

function json(res, data, status = 200) {
  cors(res)
  res.writeHead(status)
  res.end(JSON.stringify(data))
}

function enrichRestaurants(restaurants, orders) {
  const stats = {}
  for (const o of orders) {
    const rid = o.restaurant_id
    if (!stats[rid]) stats[rid] = { total_orders: 0, total_revenue: 0 }
    stats[rid].total_orders++
    stats[rid].total_revenue += o.amount
  }
  return restaurants.map(r => {
    const s = stats[String(r.id)] || { total_orders: 0, total_revenue: 0 }
    return {
      ...r,
      id: String(r.id),
      total_orders: s.total_orders,
      total_revenue: Math.round(s.total_revenue * 100) / 100,
      avg_order_value: s.total_orders > 0 ? Math.round(s.total_revenue / s.total_orders * 100) / 100 : 0
    }
  })
}

function filterOrders(orders, q) {
  return orders.filter(o => {
    if (q.restaurant_id && o.restaurant_id !== String(q.restaurant_id)) return false
    if (q.date_from && o.date < q.date_from) return false
    if (q.date_to && o.date > q.date_to) return false
    if (q.amount_min && o.amount < parseFloat(q.amount_min)) return false
    if (q.amount_max && o.amount > parseFloat(q.amount_max)) return false
    if (q.hour_min && o.hour < parseInt(q.hour_min)) return false
    if (q.hour_max && o.hour > parseInt(q.hour_max)) return false
    return true
  })
}

function paginate(arr, page, perPage) {
  const p = Math.max(1, parseInt(page) || 1)
  const pp = Math.min(100, Math.max(1, parseInt(perPage) || 10))
  return {
    data: arr.slice((p - 1) * pp, p * pp),
    meta: { total: arr.length, page: p, per_page: pp, last_page: Math.ceil(arr.length / pp) || 1 }
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); res.end(); return }

  const urlObj = new URL(req.url, 'http://localhost:8000')
  const pathname = urlObj.pathname.replace(/^\/api\/v1/, '')
  const q = Object.fromEntries(urlObj.searchParams.entries())
  const { restaurants, orders } = loadData()

  // GET /restaurants
  if (pathname === '/restaurants' && req.method === 'GET') {
    let list = enrichRestaurants(restaurants, orders)
    if (q.search) {
      const s = q.search.toLowerCase()
      list = list.filter(r => r.name.toLowerCase().includes(s) || r.cuisine.toLowerCase().includes(s) || r.location.toLowerCase().includes(s))
    }
    if (q.cuisine) list = list.filter(r => r.cuisine.toLowerCase() === q.cuisine.toLowerCase())
    const sortBy = q.sort_by || 'name'
    const sortDir = q.sort_dir || 'asc'
    list.sort((a, b) => {
      const va = a[sortBy] ?? '', vb = b[sortBy] ?? ''
      const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb))
      return sortDir === 'desc' ? -cmp : cmp
    })
    return json(res, paginate(list, q.page, q.per_page))
  }

  // GET /restaurants/:id/analytics
  const analyticsMatch = pathname.match(/^\/restaurants\/([^/]+)\/analytics$/)
  if (analyticsMatch && req.method === 'GET') {
    const id = String(analyticsMatch[1])
    const restaurant = restaurants.find(r => String(r.id) === id)
    if (!restaurant) return json(res, { error: 'Not found' }, 404)

    const filtered = filterOrders(orders, { ...q, restaurant_id: id })
    const byDay = {}
    for (const o of filtered) {
      if (!byDay[o.date]) byDay[o.date] = { date: o.date, order_count: 0, revenue: 0, hours: {} }
      byDay[o.date].order_count++
      byDay[o.date].revenue += o.amount
      byDay[o.date].hours[o.hour] = (byDay[o.date].hours[o.hour] || 0) + 1
    }
    const daily_trends = Object.values(byDay).map(d => {
      const peakHour = Object.entries(d.hours).sort((a, b) => b[1] - a[1])[0]
      return {
        date: d.date,
        order_count: d.order_count,
        revenue: Math.round(d.revenue * 100) / 100,
        avg_order_value: Math.round(d.revenue / d.order_count * 100) / 100,
        peak_hour: peakHour ? parseInt(peakHour[0]) : null
      }
    }).sort((a, b) => a.date.localeCompare(b.date))

    const totalOrders = daily_trends.reduce((s, d) => s + d.order_count, 0)
    const totalRevenue = daily_trends.reduce((s, d) => s + d.revenue, 0)
    return json(res, {
      restaurant: { ...restaurant, id: String(restaurant.id) },
      summary: {
        total_orders: totalOrders,
        total_revenue: Math.round(totalRevenue * 100) / 100,
        avg_order_value: totalOrders > 0 ? Math.round(totalRevenue / totalOrders * 100) / 100 : 0
      },
      daily_trends
    })
  }

  // GET /restaurants/:id
  const restaurantMatch = pathname.match(/^\/restaurants\/([^/]+)$/)
  if (restaurantMatch && req.method === 'GET') {
    const r = restaurants.find(r => String(r.id) === String(restaurantMatch[1]))
    if (!r) return json(res, { error: 'Not found' }, 404)
    return json(res, { ...r, id: String(r.id) })
  }

  // GET /orders
  if (pathname === '/orders' && req.method === 'GET') {
    let filtered = filterOrders(orders, q)
    const sortBy = q.sort_by || 'date'
    const sortDir = q.sort_dir || 'desc'
    filtered.sort((a, b) => {
      const va = a[sortBy] ?? '', vb = b[sortBy] ?? ''
      const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb))
      return sortDir === 'desc' ? -cmp : cmp
    })
    return json(res, paginate(filtered, q.page, q.per_page))
  }

  // GET /analytics/top-restaurants
  if (pathname === '/analytics/top-restaurants' && req.method === 'GET') {
    const restaurantMap = Object.fromEntries(restaurants.map(r => [String(r.id), r]))
    const filtered = filterOrders(orders, q)
    const stats = {}
    for (const o of filtered) {
      if (!stats[o.restaurant_id]) stats[o.restaurant_id] = { revenue: 0, order_count: 0 }
      stats[o.restaurant_id].revenue += o.amount
      stats[o.restaurant_id].order_count++
    }
    const top = Object.entries(stats)
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 3)
      .map(([rid, s]) => ({
        restaurant: { ...(restaurantMap[rid] || { id: rid }), id: String(rid) },
        revenue: Math.round(s.revenue * 100) / 100,
        order_count: s.order_count,
        avg_order_value: s.order_count > 0 ? Math.round(s.revenue / s.order_count * 100) / 100 : 0
      }))
    return json(res, { data: top })
  }

  json(res, { error: 'Not found' }, 404)
})

const PORT = 8000
server.listen(PORT, () => console.log(`Mock API running → http://localhost:${PORT}/api/v1`))
