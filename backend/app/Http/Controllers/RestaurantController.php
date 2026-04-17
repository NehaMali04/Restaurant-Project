<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RestaurantController extends Controller
{
    private function loadData(): array
    {
        return Cache::remember('app_data', 3600, function () {
            $restaurants = json_decode(file_get_contents(storage_path('data/restaurants.json')), true);
            $orders = json_decode(file_get_contents(storage_path('data/orders.json')), true);
            return compact('restaurants', 'orders');
        });
    }

    // GET /api/restaurants
    public function index(Request $request)
    {
        $data = $this->loadData();
        $restaurants = $data['restaurants'];
        $orders = $data['orders'];

        // Enrich with aggregate stats
        $stats = [];
        foreach ($orders as $order) {
            $rid = $order['restaurant_id'];
            if (!isset($stats[$rid])) {
                $stats[$rid] = ['total_orders' => 0, 'total_revenue' => 0];
            }
            if ($order['status'] === 'completed') {
                $stats[$rid]['total_orders']++;
                $stats[$rid]['total_revenue'] += $order['amount'];
            }
        }

        foreach ($restaurants as &$r) {
            $s = $stats[$r['id']] ?? ['total_orders' => 0, 'total_revenue' => 0];
            $r['total_orders'] = $s['total_orders'];
            $r['total_revenue'] = round($s['total_revenue'], 2);
            $r['avg_order_value'] = $s['total_orders'] > 0
                ? round($s['total_revenue'] / $s['total_orders'], 2)
                : 0;
        }

        // Search
        if ($search = $request->query('search')) {
            $search = strtolower($search);
            $restaurants = array_values(array_filter($restaurants, fn($r) =>
                str_contains(strtolower($r['name']), $search) ||
                str_contains(strtolower($r['cuisine']), $search) ||
                str_contains(strtolower($r['location']), $search)
            ));
        }

        // Filter by cuisine
        if ($cuisine = $request->query('cuisine')) {
            $restaurants = array_values(array_filter($restaurants, fn($r) =>
                strtolower($r['cuisine']) === strtolower($cuisine)
            ));
        }

        // Sort
        $sortBy = $request->query('sort_by', 'name');
        $sortDir = $request->query('sort_dir', 'asc');
        usort($restaurants, function ($a, $b) use ($sortBy, $sortDir) {
            $va = $a[$sortBy] ?? '';
            $vb = $b[$sortBy] ?? '';
            $cmp = is_numeric($va) ? ($va <=> $vb) : strcmp($va, $vb);
            return $sortDir === 'desc' ? -$cmp : $cmp;
        });

        // Paginate
        $page = max(1, (int) $request->query('page', 1));
        $perPage = min(50, max(1, (int) $request->query('per_page', 10)));
        $total = count($restaurants);
        $items = array_slice($restaurants, ($page - 1) * $perPage, $perPage);

        return response()->json([
            'data' => $items,
            'meta' => [
                'total' => $total,
                'page' => $page,
                'per_page' => $perPage,
                'last_page' => (int) ceil($total / $perPage),
            ]
        ]);
    }

    // GET /api/restaurants/{id}
    public function show(string $id)
    {
        $data = $this->loadData();
        $restaurant = collect($data['restaurants'])->firstWhere('id', $id);
        if (!$restaurant) {
            return response()->json(['error' => 'Not found'], 404);
        }
        return response()->json($restaurant);
    }

    // GET /api/restaurants/{id}/analytics
    public function analytics(Request $request, string $id)
    {
        $data = $this->loadData();

        $restaurant = collect($data['restaurants'])->firstWhere('id', $id);
        if (!$restaurant) {
            return response()->json(['error' => 'Not found'], 404);
        }

        $dateFrom = $request->query('date_from');
        $dateTo   = $request->query('date_to');
        $amountMin = $request->query('amount_min') !== null ? (float) $request->query('amount_min') : null;
        $amountMax = $request->query('amount_max') !== null ? (float) $request->query('amount_max') : null;
        $hourMin   = $request->query('hour_min') !== null ? (int) $request->query('hour_min') : null;
        $hourMax   = $request->query('hour_max') !== null ? (int) $request->query('hour_max') : null;

        $orders = array_filter($data['orders'], function ($o) use ($id, $dateFrom, $dateTo, $amountMin, $amountMax, $hourMin, $hourMax) {
            if ($o['restaurant_id'] !== $id) return false;
            if ($o['status'] !== 'completed') return false;
            if ($dateFrom && $o['date'] < $dateFrom) return false;
            if ($dateTo   && $o['date'] > $dateTo)   return false;
            if ($amountMin !== null && $o['amount'] < $amountMin) return false;
            if ($amountMax !== null && $o['amount'] > $amountMax) return false;
            if ($hourMin !== null && $o['hour'] < $hourMin) return false;
            if ($hourMax !== null && $o['hour'] > $hourMax) return false;
            return true;
        });

        // Aggregate by day
        $byDay = [];
        foreach ($orders as $o) {
            $d = $o['date'];
            if (!isset($byDay[$d])) {
                $byDay[$d] = ['date' => $d, 'order_count' => 0, 'revenue' => 0, 'hours' => []];
            }
            $byDay[$d]['order_count']++;
            $byDay[$d]['revenue'] += $o['amount'];
            $byDay[$d]['hours'][$o['hour']] = ($byDay[$d]['hours'][$o['hour']] ?? 0) + 1;
        }

        $dailyTrends = [];
        foreach ($byDay as $d => $day) {
            arsort($day['hours']);
            $peakHour = !empty($day['hours']) ? (int) array_key_first($day['hours']) : null;
            $dailyTrends[] = [
                'date' => $d,
                'order_count' => $day['order_count'],
                'revenue' => round($day['revenue'], 2),
                'avg_order_value' => round($day['revenue'] / $day['order_count'], 2),
                'peak_hour' => $peakHour,
            ];
        }
        usort($dailyTrends, fn($a, $b) => strcmp($a['date'], $b['date']));

        $totalOrders = array_sum(array_column($dailyTrends, 'order_count'));
        $totalRevenue = array_sum(array_column($dailyTrends, 'revenue'));

        return response()->json([
            'restaurant' => $restaurant,
            'summary' => [
                'total_orders' => $totalOrders,
                'total_revenue' => round($totalRevenue, 2),
                'avg_order_value' => $totalOrders > 0 ? round($totalRevenue / $totalOrders, 2) : 0,
            ],
            'daily_trends' => $dailyTrends,
        ]);
    }
}
