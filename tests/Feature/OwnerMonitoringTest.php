<?php

namespace Tests\Feature;

use App\Models\Barang;
use App\Models\DetailTransaksi;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OwnerMonitoringTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_log_in_and_open_the_read_only_dashboard(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $staff = $this->createUser('staf', 'andini');
        $this->createTransaction($staff, 'TRX-OWNER-000', 'selesai');

        $this->post('/login', [
            'username' => $owner->username,
            'password' => 'password',
        ])->assertRedirect(route('owner.dashboard'));

        $this->assertAuthenticatedAs($owner);

        $this->get('/owner/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Dashboard')
                ->where('stats.pendapatan_bulan_ini', 250000)
                ->where('stats.transaksi_selesai_bulan_ini', 1)
                ->has('stats.perlu_perhatian')
                ->has('stats.aktivitas_terbaru'));

        $this->get('/owner/kinerja-staf')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Staff/Leaderboard')
                ->where('kinerjaStaf.0.transaksi', 1));
    }

    public function test_owner_sees_staff_performance_and_due_return_alerts(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $staff = $this->createUser('staf', 'andini');

        $completed = $this->createTransaction($staff, 'TRX-OWNER-001', 'selesai');
        $active = $this->createTransaction(
            $staff,
            'TRX-OWNER-002',
            'sewa',
            today()->toDateString(),
        );
        $this->createOutstandingItem($active);

        $this->actingAs($owner)
            ->get('/owner/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Dashboard')
                ->where('stats.transaksi_periode', 2)
                ->where('stats.selesai_periode', 1)
                ->where('stats.jatuh_tempo_hari_ini', 1)
                ->where('stats.perlu_perhatian.0.kode', 'TRX-OWNER-002'));

        $this->get('/owner/kinerja-staf')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('kinerjaStaf.0.transaksi', 2));

        $this->get('/owner/transaksi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Transactions/Index')
                ->has('transaksis.data', 2));

        $this->get('/owner/transaksi?search=TRX-OWNER-001')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('transaksis.total', 1)
                ->where('transaksis.data.0.kode', 'TRX-OWNER-001'));

        $this->get("/owner/transaksi/{$active->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Transactions/Show')
                ->where('transaksi.kode', 'TRX-OWNER-002')
                ->has('transaksi.barang', 1));

        $this->assertDatabaseHas('transaksis', [
            'id' => $completed->id,
            'user_id' => $staff->id,
        ]);
    }

    public function test_staff_leaderboard_ranks_completed_transactions_before_total_volume(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $leader = $this->createUser('staf', 'leader');
        $highVolume = $this->createUser('staf', 'high-volume');

        $this->createTransaction($leader, 'TRX-RANK-001', 'selesai');
        $this->createTransaction($leader, 'TRX-RANK-002', 'selesai');
        $this->createTransaction($highVolume, 'TRX-RANK-003', 'selesai');
        $this->createTransaction($highVolume, 'TRX-RANK-004', 'batal');
        $this->createTransaction($highVolume, 'TRX-RANK-005', 'batal');

        $this->actingAs($owner)
            ->get('/owner/kinerja-staf')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Staff/Leaderboard')
                ->where('kinerjaStaf.0.username', $leader->username)
                ->where('kinerjaStaf.0.selesai', 2)
                ->where('kinerjaStaf.1.username', $highVolume->username));
    }

    public function test_owner_can_view_and_download_transaction_and_item_reports(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $staff = $this->createUser('staf', 'andini');
        $this->createTransaction($staff, 'TRX-REPORT-001', 'selesai');

        Barang::create([
            'kode_barang' => 'BRG-REPORT-001',
            'nama_barang' => 'Gaun Laporan',
            'slug' => 'gaun-laporan',
            'harga_sewa' => 150000,
            'stok' => 2,
            'status' => 'tersedia',
        ]);

        $this->actingAs($owner)
            ->get('/owner/laporan/barang')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Reports/Barang')
                ->has('barangs', 1));

        $this->get('/owner/laporan/transaksi/export-pdf?staff_id='.$staff->id.'&status=selesai')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->get('/owner/laporan/barang/export-pdf?search=BRG-REPORT-001')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->get('/owner/laporan/pendapatan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Reports/Pendapatan')
                ->where('totalPendapatan', 250000)
                ->has('transaksis', 1));

        $this->get(
            '/owner/laporan/pendapatan/export-pdf?start_date='.today()->toDateString().
            '&end_date='.today()->toDateString()
        )
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->get('/admin/laporan/barang/export-pdf')->assertForbidden();
    }

    public function test_dashboard_monthly_income_uses_calendar_month_not_dashboard_filters(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $staff = $this->createUser('staf', 'andini');

        $currentMonth = $this->createTransaction($staff, 'TRX-INCOME-001', 'selesai');
        $currentMonth->update(['total_harga' => 400000]);

        $previousMonth = $this->createTransaction($staff, 'TRX-INCOME-002', 'selesai');
        $previousMonth->forceFill([
            'created_at' => now()->subMonth()->startOfMonth(),
            'total_harga' => 900000,
        ])->save();

        $this->createTransaction($staff, 'TRX-INCOME-003', 'sewa')
            ->update(['total_harga' => 700000]);

        $this->actingAs($owner)
            ->get('/owner/dashboard?start_date='.
                now()->subMonth()->startOfMonth()->toDateString().
                '&end_date='.now()->subMonth()->endOfMonth()->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.pendapatan_bulan_ini', 400000)
                ->where('stats.transaksi_selesai_bulan_ini', 1)
                ->where('stats.transaksi_periode', 2)
                ->where('stats.selesai_periode', 1));
    }

    public function test_owner_routes_are_separate_from_admin_and_staff_workflows(): void
    {
        $owner = $this->createUser('owner', 'pemilik');
        $staff = $this->createUser('staf', 'andini');

        $this->get('/owner/dashboard')->assertRedirect(route('login'));

        $this->actingAs($owner)
            ->get('/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($owner)
            ->get('/pelayan/dashboard')
            ->assertForbidden();

        $this->actingAs($staff)
            ->get('/owner/kinerja-staf')
            ->assertForbidden();

        $this->actingAs($staff)
            ->get('/owner/dashboard')
            ->assertForbidden();

        $this->actingAs($owner)
            ->post('/owner/transaksi')
            ->assertMethodNotAllowed();

        $this->get('/laporan')->assertNotFound();
    }

    public function test_staff_transaction_actions_are_recorded_and_visible_to_owner(): void
    {
        $staff = $this->createUser('staf', 'andini');
        $owner = $this->createUser('owner', 'pemilik');
        $transaction = $this->createTransaction($staff, 'TRX-OWNER-003', 'proses');

        $this->actingAs($staff)
            ->put("/pelayan/transaksi/{$transaction->id}/ambil")
            ->assertRedirect(route('pelayan.transaksi.show', $transaction->id));

        $this->assertDatabaseHas('aktivitas_transaksis', [
            'transaksi_id' => $transaction->id,
            'user_id' => $staff->id,
            'aksi' => 'barang_diambil',
            'nama_pelaku' => $staff->nama_lengkap,
            'status_sebelum' => 'proses',
            'status_sesudah' => 'sewa',
        ]);

        $this->actingAs($owner)
            ->get('/owner/aktivitas')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Owner/Activities/Index')
                ->where('aktivitas.data.0.nama_pelaku', $staff->nama_lengkap)
                ->where('aktivitas.data.0.kode_transaksi', 'TRX-OWNER-003'));
    }

    public function test_admin_can_create_an_owner_account(): void
    {
        $admin = $this->createUser('admin', 'administrator');

        $this->actingAs($admin)
            ->post('/admin/users', [
                'username' => 'owner.baru',
                'email' => 'owner.baru@example.test',
                'password' => 'Password123!',
                'password_confirmation' => 'Password123!',
                'nama_lengkap' => 'Owner Baru',
                'role' => 'owner',
            ])
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', [
            'username' => 'owner.baru',
            'role' => 'owner',
        ]);
    }

    public function test_user_with_transactions_cannot_be_deleted_and_keep_staff_attribution(): void
    {
        $admin = $this->createUser('admin', 'administrator');
        $staff = $this->createUser('staf', 'andini');
        $transaction = $this->createTransaction($staff, 'TRX-OWNER-004', 'selesai');

        $this->actingAs($admin)
            ->from('/admin/users')
            ->delete("/admin/users/{$staff->id}")
            ->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', ['id' => $staff->id]);
        $this->assertDatabaseHas('transaksis', [
            'id' => $transaction->id,
            'user_id' => $staff->id,
        ]);
    }

    private function createUser(string $role, string $username): User
    {
        return User::create([
            'username' => "{$username}.".uniqid(),
            'email' => "{$username}.".uniqid().'@example.test',
            'password' => Hash::make('password'),
            'nama_lengkap' => ucfirst($username),
            'role' => $role,
            'is_active' => true,
        ]);
    }

    private function createTransaction(
        User $staff,
        string $code,
        string $status,
        ?string $returnDate = null
    ): Transaksi {
        return Transaksi::create([
            'kode_transaksi' => $code,
            'user_id' => $staff->id,
            'tgl_sewa' => today()->toDateString(),
            'tgl_harus_kembali' => $returnDate ?? today()->addDays(3)->toDateString(),
            'total_harga' => 250000,
            'dp' => 125000,
            'sisa_pembayaran' => 125000,
            'deposit_tipe' => 'uang',
            'status' => $status,
        ]);
    }

    private function createOutstandingItem(Transaksi $transaction): void
    {
        $item = Barang::create([
            'kode_barang' => 'BRG-'.$transaction->id,
            'nama_barang' => 'Gaun Monitoring',
            'slug' => 'gaun-monitoring-'.$transaction->id,
            'harga_sewa' => 125000,
            'stok' => 1,
            'status' => 'disewa',
        ]);

        DetailTransaksi::create([
            'transaksi_id' => $transaction->id,
            'barang_id' => $item->id,
            'harga_sewa' => 125000,
            'status_kembali' => 'belum',
        ]);
    }
}
