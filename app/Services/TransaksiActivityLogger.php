<?php

namespace App\Services;

use App\Models\AktivitasTransaksi;
use App\Models\Transaksi;
use Illuminate\Support\Facades\Auth;

class TransaksiActivityLogger
{
    public function record(
        Transaksi $transaksi,
        string $action,
        ?string $statusBefore,
        ?string $statusAfter,
        ?string $description = null,
        ?int $itemCount = null
    ): void {
        $actor = Auth::user();

        AktivitasTransaksi::create([
            'transaksi_id' => $transaksi->id,
            'user_id' => $actor?->getAuthIdentifier(),
            'kode_transaksi' => $transaksi->kode_transaksi,
            'aksi' => $action,
            'nama_pelaku' => $actor?->nama_lengkap,
            'status_sebelum' => $statusBefore,
            'status_sesudah' => $statusAfter,
            'jumlah_barang' => $itemCount,
            'keterangan' => $description,
        ]);
    }
}
