<?php

namespace App\Http\Controllers\Owner;

use App\Http\Controllers\Controller;
use App\Models\Barang;
use App\Models\Kategori;
use App\Models\Transaksi;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class LaporanController extends Controller
{
    public function pendapatan(Request $request)
    {
        $filters = $this->incomePeriodFilters($request);
        $transaksis = $this->incomeRows($filters);

        return Inertia::render('Owner/Reports/Pendapatan', [
            'transaksis' => $transaksis,
            'totalPendapatan' => $transaksis->sum('nilai'),
            'filters' => $filters,
        ]);
    }

    public function exportPendapatanPdf(Request $request)
    {
        $filters = $this->incomePeriodFilters($request);
        $transaksis = $this->incomeRows($filters);
        $logoPath = public_path('images/logo-boesafashion.jpg');

        if (! is_file($logoPath)) {
            throw new \RuntimeException('Logo laporan tidak ditemukan.');
        }

        $printedAt = now()->format('d/m/Y H:i:s');
        $pdf = Pdf::loadView('pdf.laporan-pendapatan', [
            'transaksis' => $transaksis,
            'totalPendapatan' => $transaksis->sum('nilai'),
            'startDate' => Carbon::parse($filters['start_date'])->format('d/m/Y'),
            'endDate' => Carbon::parse($filters['end_date'])->format('d/m/Y'),
            'printedAt' => $printedAt,
            'printedDate' => now()->locale('id')->translatedFormat('d F Y'),
            'documentNumber' => 'PEND-'.now()->format('Ymd-His'),
            'logo' => 'data:image/jpeg;base64,'.base64_encode(file_get_contents($logoPath)),
        ])->setPaper('a4', 'landscape');

        $this->addPdfPageNumbers($pdf);

        return $pdf->download(
            'laporan-pendapatan-'.$filters['start_date'].'-'.$filters['end_date'].'.pdf'
        );
    }

    public function barang(Request $request)
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'kategori' => 'nullable|string|max:100',
            'status' => 'nullable|in:tersedia,disewa,maintenance',
        ]);

        $query = Barang::with('kategori')->withCount('detailTransaksis');

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($builder) use ($search) {
                $builder->where('nama_barang', 'like', "%{$search}%")
                    ->orWhere('kode_barang', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['kategori'])) {
            if ($filters['kategori'] === '-') {
                $query->whereDoesntHave('kategori');
            } else {
                $query->whereHas(
                    'kategori',
                    fn ($builder) => $builder->where('nama_kategori', $filters['kategori']),
                );
            }
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $barangs = $query->orderByDesc('total_disewa')
            ->get()
            ->map(fn (Barang $barang) => [
                'id' => $barang->id,
                'kode_barang' => $barang->kode_barang,
                'nama_barang' => $barang->nama_barang,
                'kategori' => $barang->kategori?->nama_kategori ?? '-',
                'ukuran' => $barang->ukuran ?? '-',
                'warna' => $barang->warna ?? '-',
                'harga_sewa' => (float) $barang->harga_sewa,
                'stok' => $barang->stok,
                'total_disewa' => (int) $barang->detail_transaksis_count,
                'total_pendapatan' => $barang->detail_transaksis_count * (float) $barang->harga_sewa,
                'status' => $barang->status,
            ]);

        return Inertia::render('Owner/Reports/Barang', [
            'barangs' => $barangs,
            'kategoris' => Kategori::orderBy('nama_kategori')->pluck('nama_kategori'),
            'filters' => $filters,
        ]);
    }

    private function incomePeriodFilters(Request $request): array
    {
        $validated = $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $endDate = $validated['end_date'] ?? today()->toDateString();
        $startDate = $validated['start_date']
            ?? Carbon::parse($endDate)->startOfMonth()->toDateString();

        if ($startDate > $endDate) {
            throw ValidationException::withMessages([
                'end_date' => 'Tanggal akhir harus sama dengan atau setelah tanggal awal.',
            ]);
        }

        return [
            'start_date' => $startDate,
            'end_date' => $endDate,
        ];
    }

    private function incomeQuery(array $filters): Builder
    {
        return Transaksi::with(['pelanggan:id,nama', 'user:id,nama_lengkap'])
            ->pendapatanSelesaiDalamPeriode($filters['start_date'], $filters['end_date']);
    }

    private function incomeRows(array $filters)
    {
        return $this->incomeQuery($filters)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Transaksi $transaction) => [
                'kode_transaksi' => $transaction->kode_transaksi,
                'pelanggan' => $transaction->pelanggan?->nama ?? 'Walk-in',
                'staf' => $transaction->user?->nama_lengkap ?? 'Tidak diketahui',
                'tanggal' => $transaction->created_at->format('d/m/Y'),
                'nilai' => (float) $transaction->total_harga,
            ]);
    }

    private function addPdfPageNumbers($pdf): void
    {
        $pdf->render();
        $canvas = $pdf->getDomPDF()->getCanvas();
        $fontMetrics = $pdf->getDomPDF()->getFontMetrics();
        $font = $fontMetrics->getFont('DejaVu Sans', 'normal');
        $pageText = 'Halaman {PAGE_NUM} dari {PAGE_COUNT}';
        $pageTextWidth = $fontMetrics->getTextWidth($pageText, $font, 8);

        $canvas->page_text(
            $canvas->get_width() - 32 - $pageTextWidth,
            $canvas->get_height() - 18,
            $pageText,
            $font,
            8,
            [90, 90, 90],
        );
    }
}
