<?php

namespace App\Http\Controllers\Owner;

use App\Http\Controllers\Controller;
use App\Models\AktivitasTransaksi;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MonitoringController extends Controller
{
    public function index()
    {
        $monthStart = now()->startOfMonth()->toDateString();
        $monthEnd = today()->toDateString();
        $periodQuery = Transaksi::query()
            ->whereDate('created_at', '>=', $monthStart)
            ->whereDate('created_at', '<=', $monthEnd);
        $monthlyIncome = Transaksi::pendapatanSelesaiDalamPeriode($monthStart, $monthEnd);

        $activeRentals = Transaksi::where('status', 'sewa')
            ->whereHas('detailTransaksis', fn (Builder $query) => $query->where('status_kembali', 'belum'));

        $dueReturns = (clone $activeRentals)
            ->whereDate('tgl_harus_kembali', '<=', today());

        $recentActivity = AktivitasTransaksi::with('user')
            ->with('transaksi:id,kode_transaksi')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn (AktivitasTransaksi $activity) => $this->presentActivity($activity));

        $stats = [
            'transaksi_periode' => (clone $periodQuery)->count(),
            'selesai_periode' => (clone $periodQuery)->where('status', 'selesai')->count(),
            'sewa_aktif' => (clone $activeRentals)->count(),
            'jatuh_tempo_hari_ini' => (clone $dueReturns)->whereDate('tgl_harus_kembali', today())->count(),
            'terlambat' => (clone $dueReturns)->whereDate('tgl_harus_kembali', '<', today())->count(),
            'pendapatan_bulan_ini' => (float) (clone $monthlyIncome)->sum('total_harga'),
            'transaksi_selesai_bulan_ini' => (clone $monthlyIncome)->count(),
            'perlu_perhatian' => (clone $dueReturns)
                ->with(['pelanggan:id,nama', 'user:id,nama_lengkap'])
                ->orderBy('tgl_harus_kembali')
                ->take(8)
                ->get()
                ->map(fn (Transaksi $transaction) => [
                    'id' => $transaction->id,
                    'kode' => $transaction->kode_transaksi,
                    'pelanggan' => $transaction->pelanggan?->nama ?? 'Walk-in',
                    'staf' => $transaction->user?->nama_lengkap ?? 'Tidak diketahui',
                    'tgl_kembali' => $transaction->tgl_harus_kembali->format('d/m/Y'),
                    'terlambat_hari' => $transaction->tgl_harus_kembali->lt(today())
                        ? $transaction->tgl_harus_kembali->diffInDays(today())
                        : 0,
                ]),
            'aktivitas_terbaru' => $recentActivity,
        ];

        return Inertia::render('Owner/Dashboard', [
            'stats' => $stats,
        ]);
    }

    public function kinerjaStaf(Request $request)
    {
        $filters = $this->validateFilters($request, false);
        $filters['start_date'] ??= now()->startOfMonth()->toDateString();
        $filters['end_date'] ??= today()->toDateString();

        return Inertia::render('Owner/Staff/Leaderboard', [
            'kinerjaStaf' => $this->staffPerformance($filters),
            'filters' => $filters,
        ]);
    }

    public function transaksi(Request $request)
    {
        $filters = $this->validateFilters($request, true, true, true);
        $query = $this->applyTransactionFilters(
            Transaksi::with(['pelanggan:id,nama', 'user:id,nama_lengkap']),
            $filters,
        );

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $builder) use ($search) {
                $builder->where('kode_transaksi', 'like', "%{$search}%")
                    ->orWhereHas('pelanggan', fn (Builder $customerQuery) => $customerQuery->where('nama', 'like', "%{$search}%"));
            });
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $transactions = $query
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Transaksi $transaction) => [
                'id' => $transaction->id,
                'kode' => $transaction->kode_transaksi,
                'pelanggan' => $transaction->pelanggan?->nama ?? 'Walk-in',
                'staf' => $transaction->user?->nama_lengkap ?? 'Tidak diketahui',
                'tgl_sewa' => $transaction->tgl_sewa->format('d/m/Y'),
                'tgl_kembali' => $transaction->tgl_harus_kembali->format('d/m/Y'),
                'total' => (float) $transaction->total_harga,
                'status' => $transaction->status,
            ]);

        return Inertia::render('Owner/Transactions/Index', [
            'transaksis' => $transactions,
            'filters' => $filters,
            'staffOptions' => $this->staffOptions(),
        ]);
    }

    public function showTransaksi(int $id)
    {
        $transaction = Transaksi::with([
            'pelanggan:id,nama,no_telepon',
            'user:id,nama_lengkap',
            'detailTransaksis.barang:id,nama_barang,ukuran',
            'aktivitasTransaksis' => fn ($query) => $query->with('user')->latest(),
        ])->findOrFail($id);

        return Inertia::render('Owner/Transactions/Show', [
            'transaksi' => [
                'id' => $transaction->id,
                'kode' => $transaction->kode_transaksi,
                'pelanggan' => $transaction->pelanggan?->nama ?? 'Walk-in',
                'no_telepon' => $transaction->pelanggan?->no_telepon,
                'staf' => $transaction->user?->nama_lengkap ?? 'Tidak diketahui',
                'tgl_sewa' => $transaction->tgl_sewa->format('d/m/Y'),
                'tgl_harus_kembali' => $transaction->tgl_harus_kembali->format('d/m/Y'),
                'tgl_kembali' => $transaction->tgl_kembali?->format('d/m/Y'),
                'total_harga' => (float) $transaction->total_harga,
                'dp' => (float) $transaction->dp,
                'sisa_pembayaran' => (float) $transaction->sisa_pembayaran,
                'denda' => (float) $transaction->denda,
                'status' => $transaction->status,
                'barang' => $transaction->detailTransaksis->map(fn ($detail) => [
                    'nama' => $detail->barang?->nama_barang ?? 'Barang dihapus',
                    'ukuran' => $detail->ukuran ?? $detail->barang?->ukuran ?? '-',
                    'status_kembali' => $detail->status_kembali,
                    'kondisi' => $detail->kondisi,
                ]),
                'aktivitas' => $transaction->aktivitasTransaksis
                    ->map(fn (AktivitasTransaksi $activity) => $this->presentActivity($activity)),
            ],
        ]);
    }

    public function aktivitas(Request $request)
    {
        $filters = $this->validateFilters($request, true);
        $activities = $this->applyActivityFilters(
            AktivitasTransaksi::with('user')->with('transaksi:id,kode_transaksi'),
            $filters,
        )
            ->latest()
            ->paginate(25)
            ->withQueryString()
            ->through(fn (AktivitasTransaksi $activity) => $this->presentActivity($activity));

        return Inertia::render('Owner/Activities/Index', [
            'aktivitas' => $activities,
            'filters' => $filters,
            'staffOptions' => $this->staffOptions(),
        ]);
    }

    private function staffPerformance(array $filters)
    {
        $staffMetrics = $this->applyTransactionFilters(Transaksi::query(), $filters)
            ->whereNotNull('user_id')
            ->select('user_id')
            ->selectRaw('COUNT(*) as total_transaksi')
            ->selectRaw("SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as total_selesai")
            ->selectRaw("SUM(CASE WHEN status = 'batal' THEN 1 ELSE 0 END) as total_batal")
            ->selectRaw("SUM(CASE WHEN status = 'selesai' THEN total_harga ELSE 0 END) as nilai_selesai")
            ->groupBy('user_id')
            ->get()
            ->keyBy('user_id');

        $returnCounts = $this->applyActivityFilters(
            AktivitasTransaksi::query()->where('aksi', 'pengembalian_diproses'),
            $filters,
        )
            ->whereNotNull('user_id')
            ->select('user_id')
            ->selectRaw('SUM(jumlah_barang) as total_barang_dikembalikan')
            ->groupBy('user_id')
            ->pluck('total_barang_dikembalikan', 'user_id');

        return User::where('role', 'staf')
            ->orderBy('nama_lengkap')
            ->get(['id', 'nama_lengkap', 'username', 'is_active'])
            ->map(function (User $staff) use ($staffMetrics, $returnCounts) {
                $metrics = $staffMetrics->get($staff->id);

                return [
                    'id' => $staff->id,
                    'nama' => $staff->nama_lengkap,
                    'username' => $staff->username,
                    'is_active' => $staff->is_active,
                    'transaksi' => (int) ($metrics->total_transaksi ?? 0),
                    'selesai' => (int) ($metrics->total_selesai ?? 0),
                    'batal' => (int) ($metrics->total_batal ?? 0),
                    'nilai_selesai' => (float) ($metrics->nilai_selesai ?? 0),
                    'barang_dikembalikan' => (int) ($returnCounts[$staff->id] ?? 0),
                ];
            })
            ->sort(function (array $first, array $second) {
                return ($second['selesai'] <=> $first['selesai'])
                    ?: ($second['nilai_selesai'] <=> $first['nilai_selesai'])
                    ?: ($second['transaksi'] <=> $first['transaksi'])
                    ?: strcasecmp($first['nama'], $second['nama']);
            })
            ->values();
    }

    private function validateFilters(
        Request $request,
        bool $includeStaff,
        bool $includeStatus = false,
        bool $includeSearch = false
    ): array {
        $rules = [
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ];

        if ($includeStaff) {
            $rules['staff_id'] = 'nullable|integer|exists:users,id';
        }

        if ($includeStatus) {
            $rules['status'] = 'nullable|in:pending,proses,sewa,selesai,batal';
        }

        if ($includeSearch) {
            $rules['search'] = 'nullable|string|max:100';
        }

        $filters = $request->validate($rules);

        if (! empty($filters['staff_id']) && ! User::where('id', $filters['staff_id'])->where('role', 'staf')->exists()) {
            throw ValidationException::withMessages([
                'staff_id' => 'Pilih akun staf yang valid.',
            ]);
        }

        return $filters;
    }

    private function applyTransactionFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['start_date'] ?? null, fn (Builder $builder, $date) => $builder->whereDate('created_at', '>=', $date))
            ->when($filters['end_date'] ?? null, fn (Builder $builder, $date) => $builder->whereDate('created_at', '<=', $date))
            ->when($filters['staff_id'] ?? null, fn (Builder $builder, $staffId) => $builder->where('user_id', $staffId));
    }

    private function applyActivityFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['start_date'] ?? null, fn (Builder $builder, $date) => $builder->whereDate('created_at', '>=', $date))
            ->when($filters['end_date'] ?? null, fn (Builder $builder, $date) => $builder->whereDate('created_at', '<=', $date))
            ->when($filters['staff_id'] ?? null, fn (Builder $builder, $staffId) => $builder->where('user_id', $staffId));
    }

    private function presentActivity(AktivitasTransaksi $activity): array
    {
        return [
            'id' => $activity->id,
            'kode_transaksi' => $activity->kode_transaksi,
            'aksi' => $activity->aksi,
            'nama_pelaku' => $activity->nama_pelaku ?? $activity->user?->nama_lengkap ?? 'Akun tidak tersedia',
            'status_sebelum' => $activity->status_sebelum,
            'status_sesudah' => $activity->status_sesudah,
            'jumlah_barang' => $activity->jumlah_barang,
            'keterangan' => $activity->keterangan,
            'created_at' => $activity->created_at->format('d/m/Y H:i'),
            'transaksi_id' => $activity->transaksi_id,
        ];
    }

    private function staffOptions()
    {
        return User::where('role', 'staf')
            ->orderBy('nama_lengkap')
            ->get(['id', 'nama_lengkap', 'is_active'])
            ->map(fn (User $staff) => [
                'id' => $staff->id,
                'nama' => $staff->nama_lengkap,
                'is_active' => $staff->is_active,
            ]);
    }
}
