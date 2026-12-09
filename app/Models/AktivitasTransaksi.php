<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AktivitasTransaksi extends Model
{
    protected $table = 'aktivitas_transaksis';

    protected $fillable = [
        'transaksi_id',
        'user_id',
        'kode_transaksi',
        'aksi',
        'nama_pelaku',
        'status_sebelum',
        'status_sesudah',
        'jumlah_barang',
        'keterangan',
    ];

    protected $casts = [
        'jumlah_barang' => 'integer',
    ];

    public function transaksi(): BelongsTo
    {
        return $this->belongsTo(Transaksi::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
