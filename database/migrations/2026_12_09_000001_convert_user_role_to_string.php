<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('staf')->change();
        });
    }

    public function down(): void
    {
        if (DB::table('users')->where('role', 'owner')->exists()) {
            throw new RuntimeException('Hapus atau ubah akun Owner sebelum membatalkan migrasi role.');
        }

        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'staf'])->default('staf')->change();
        });
    }
};
