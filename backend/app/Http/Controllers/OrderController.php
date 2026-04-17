<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class OrderController extends Controller
{
    private function loadOrders(): array
    {
        return Cache::remember('orders_data', 3600, function () {
            return json_decode(file_get_contents(storage_path('data/orders.json')), true);
        });
    }

    // GET /api/orders
    public function index(Request $request)
    {
        $orders = $this->loadOrders();

        $restaurantId = $request->query('restaurant_id');
        $dateFrom     = $request->query('date_from');
        $dateTo       = $request->query('date_to');
        $amountMin    = $request->query('amount_min') !== null ? (float) $request->query('amount_min') : null;
        $amountMax    = $request->query('amount_max') !== null ? (float) $request->query('amount_max') : null;
        $hourMin      = $request->query('hour_min') !== null ? (int) $request->query('hour_min') : null;
        $hourMax      = $request->query('hour_max') !== null ? (int) $request->query('hour_max') : null;
        $status       = $request->query('status');

        $filtered = array_values(array_filter($orders, function ($o) use (
            $restaurantId, $dateFrom, $dateTo, $amountMin, $amountMax, $hourMin, $hourMax, $status
        ) {
            if ($restaurantId && $o['restaurant_id'] !== $restaurantId) return false;
            if ($dateFrom && $o['date'] < $dateFrom) return false;
            if ($dateTo   && $o['date'] > $dateTo)   return false;
            if ($amountMin !== null && $o['amount'] < $amountMin) return false;
            if ($amountMax !== null && $o['amount'] > $amountMax) return false;
            if ($hourMin !== null && $o['hour'] < $hourMin) return false;
            if ($hourMax !== null && $o['hour'] > $hourMax) return false;
            if ($status && $o['status'] !== $status) return false;
            return true;
        }));

        // Sort
        $sortBy  = $request->query('sort_by', 'date');
        $sortDir = $request->query('sort_dir', 'desc');
        usort($filtered, function ($a, $b) use ($sortBy, $sortDir) {
            $va = $a[$sortBy] ?? '';
            $vb = $b[$sortBy] ?? '';
            $cmp = is_numeric($va) ? ($va <=> $vb) : strcmp($va, $vb);
            return $sortDir === 'desc' ? -$cmp : $cmp;
        });

        // Paginate
        $page    = max(1, (int) $request->query('page', 1));
        $perPage = min(100, max(1, (int) $request->query('per_page', 20)));
        $total   = count($filtered);
        $items   = array_slice($filtered, ($page - 1) * $perPage, $perPage);

        return response()->json([
            'data' => $items,
            'meta' => [
                'total'     => $total,
                'page'      => $page,
                'per_page'  => $perPage,
                'last_page' => (int) ceil($total / $perPage),
            ]
        ]);
    }

    // GET /api/analytics/top-restaurants
    public function topRestaurants(Request $request)
    {
        $cacheKey = 'top_restaurants_' . md5(json_encode($request->query()));

        return Cache::remember($cacheKey, 300, function () use ($request) {
            $orders = $this->loadOrders();
            $restaurants = json_decode(file_get_contents(storage_path('data/restaurants.json')), true);
            $restaurantMap = array_column($restaurants, null, 'id');

            $dateFrom  = $request->query('date_from');
            $dateTo    = $request->query('date_to');
            $amountMin = $request->query('amount_min') !== null ? (float) $request->query('amount_min') : null;
            $amountMax = $request->query('amount_max') !== null ? (float) $request->query('amount_max') : null;
            $hourMin   = $request->query('hour_min') !== null ? (int) $request->query('hour_min') : null;
            $hourMax   = $request->query('hour_max') !== null ? (int) $request->query('hour_max') : null;

            $stats = [];
            foreach ($orders as $o) {
                if ($o['status'] !== 'completed') continue;
                if ($dateFrom && $o['date'] < $dateFrom) continue;
                if ($dateTo   && $o['date'] > $dateTo)   continue;
                if ($amountMin !== null && $o['amount'] < $amountMin) continue;
                if ($amountMax !== null && $o['amount'] > $amountMax) continue;
                if ($hourMin !== null && $o['hour'] < $hourMin) continue;
                if ($hourMax !== null && $o['hour'] > $hourMax) continue;

                $rid = $o['restaurant_id'];
                if (!isset($stats[$rid])) {
                    $stats[$rid] = ['revenue' => 0, 'order_count' => 0];
                }
                $stats[$rid]['revenue'] += $o['amount'];
                $stats[$rid]['order_count']++;
            }

            arsort($stats);
            $top = array_slice($stats, 0, 3, true);

            $result = [];
            foreach ($top as $rid => $s) {
                $result[] = [
                    'restaurant' => $restaurantMap[$rid] ?? ['id' => $rid],
                    'revenue' => round($s['revenue'], 2),
                    'order_count' => $s['order_count'],
                    'avg_order_value' => $s['order_count'] > 0
                        ? round($s['revenue'] / $s['order_count'], 2)
                        : 0,
                ];
            }

            return response()->json(['data' => $result]);
        });
    }
}
