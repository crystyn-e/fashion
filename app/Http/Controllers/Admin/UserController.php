<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia; // <-- TAMBAHKAN INI

class UserController extends Controller
{
    public function index()
    {
        $users = User::whereIn('role', ['staf', 'owner'])
            ->orderBy('nama_lengkap')
            ->paginate(10)
            ->through(fn($user) => [
                'id' => $user->id,
                'username' => $user->username,
                'email' => $user->email,
                'nama_lengkap' => $user->nama_lengkap,
                'no_telepon' => $user->no_telepon,
                'alamat' => $user->alamat,
                'role' => $user->role,
                'role_name' => $user->role_name,
                'is_active' => $user->is_active,
                'created_at' => $user->created_at?->format('d M Y'),
            ]);

        return Inertia::render('Admin/Users/Index', [
            'users' => $users
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Users/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'username' => 'required|string|max:50|unique:users',
            'email' => 'required|string|email|max:100|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'nama_lengkap' => 'required|string|max:100',
            'no_telepon' => 'nullable|string|max:15',
            'alamat' => 'nullable|string',
            'role' => 'required|in:staf,owner',
        ]);

        User::create([
            'username' => $request->username,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'nama_lengkap' => $request->nama_lengkap,
            'no_telepon' => $request->no_telepon,
            'alamat' => $request->alamat,
            'role' => $request->role,
            'is_active' => true,
        ]);

        $roleLabel = $request->role === 'owner' ? 'Owner' : 'staf';

        return redirect()->route('admin.users.index')
            ->with('success', "Akun {$roleLabel} berhasil ditambahkan");
    }

    public function edit(User $user)
    {
        if (!$this->isManagedUser($user)) {
            return redirect()->route('admin.users.index')
                ->with('error', 'Akun ini tidak dapat dikelola dari halaman pengguna.');
        }

        return Inertia::render('Admin/Users/Edit', [
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'email' => $user->email,
                'nama_lengkap' => $user->nama_lengkap,
                'no_telepon' => $user->no_telepon,
                'alamat' => $user->alamat,
                'role' => $user->role,
                'is_active' => $user->is_active,
            ]
        ]);
    }

    public function update(Request $request, User $user)
    {
        if (!$this->isManagedUser($user)) {
            return redirect()->route('admin.users.index')
                ->with('error', 'Akun ini tidak dapat dikelola dari halaman pengguna.');
        }

        $request->validate([
            'username' => 'required|string|max:50|unique:users,username,' . $user->id,
            'email' => 'required|string|email|max:100|unique:users,email,' . $user->id,
            'nama_lengkap' => 'required|string|max:100',
            'no_telepon' => 'nullable|string|max:15',
            'alamat' => 'nullable|string',
            'role' => 'required|in:staf,owner',
        ]);

        $user->update([
            'username' => $request->username,
            'email' => $request->email,
            'nama_lengkap' => $request->nama_lengkap,
            'no_telepon' => $request->no_telepon,
            'alamat' => $request->alamat,
            'role' => $request->role,
        ]);

        return redirect()->route('admin.users.index')
            ->with('success', 'Akun berhasil diperbarui');
    }

    public function resetPassword(Request $request, User $user)
    {
        if (!$this->isManagedUser($user)) {
            return back()->with('error', 'Akun ini tidak dapat dikelola dari halaman pengguna.');
        }

        $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user->update([
            'password' => Hash::make($request->password)
        ]);

        return redirect()->route('admin.users.index')
            ->with('success', 'Password akun berhasil direset');
    }

    public function toggleActive(User $user)
    {
        // Cegah nonaktifkan diri sendiri
      

        if (!$this->isManagedUser($user)) {
            return back()->with('error', 'Akun ini tidak dapat dikelola dari halaman pengguna.');
        }

        $user->update([
            'is_active' => !$user->is_active
        ]);

        $status = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return redirect()->route('admin.users.index')
            ->with('success', "Akun {$user->role_name} berhasil {$status}");
    }

    public function destroy(User $user)
    {
        if (!$this->isManagedUser($user)) {
            return back()->with('error', 'Akun ini tidak dapat dikelola dari halaman pengguna.');
        }

        if ($user->transaksis()->exists()) {
            return back()->with('error', 'Akun ini memiliki riwayat transaksi. Nonaktifkan akun agar riwayat tetap tercatat.');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'Akun berhasil dihapus');
    }

    private function isManagedUser(User $user): bool
    {
        return in_array($user->role, ['staf', 'owner'], true);
    }
}
