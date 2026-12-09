<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aktivitas_transaksis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaksi_id')->nullable()->constrained('transaksis')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('kode_transaksi', 20);
            $table->string('aksi', 50);
            $table->string('nama_pelaku')->nullable();
            $table->string('status_sebelum')->nullable();
            $table->string('status_sesudah')->nullable();
            $table->unsignedSmallInteger('jumlah_barang')->nullable();
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->index(['aksi', 'created_at']);
            $table->index(['user_id', 'created_at']);
            $table->index(['transaksi_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aktivitas_transaksis');
    }
};
