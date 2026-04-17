const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

export interface Restaurant {
  id: string
  name: string
  cuisine: string
  location: string
  rating: number
  status: string
  total_orders?: number
  total_revenue?: number
  avg_order_value?: number
}

export interface DailyTrend {
  date: string
  order_count: number
  revenue: number
  avg_order_value: number
  peak_hour: number | null
}

export interface AnalyticsResponse {
  restaurant: Restaurant
  summary: { total_orders: number; total_revenue: number; avg_order_value: number }
  daily_trends: DailyTrend[]
}

export interface TopRestaurant {
  restaurant: Restaurant
  revenue: number
  order_count: number
  avg_order_value: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: { total: number; page: number; per_page: number; last_page: number }
}

async function get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${BASE}${path}`)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
    })
  }
  const res = await fetch(url.toString(), { cache: 'no-store' })
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

export const api = {
  getRestaurants: (params?: Record<string, string | number | undefined>) =>
    get<PaginatedResponse<Restaurant>>('/restaurants', params),

  getRestaurantAnalytics: (id: string, params?: Record<string, string | number | undefined>) =>
    get<AnalyticsResponse>(`/restaurants/${id}/analytics`, params),

  getTopRestaurants: (params?: Record<string, string | number | undefined>) =>
    get<{ data: TopRestaurant[] }>('/analytics/top-restaurants', params),
}
