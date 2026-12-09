import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link, router } from "@inertiajs/react";
import {
    CheckCircleIcon,
    TrophyIcon,
    UsersIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const rankStyles = [
    "border-amber-200 bg-amber-50 text-amber-700",
    "border-slate-200 bg-slate-50 text-slate-600",
    "border-orange-200 bg-orange-50 text-orange-700",
];

export default function Leaderboard({ kinerjaStaf = [], filters = {} }) {
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");
    const highestCompleted = Math.max(
        1,
        ...kinerjaStaf.map((staff) => staff.selesai),
    );
    const totalCompleted = kinerjaStaf.reduce(
        (total, staff) => total + staff.selesai,
        0,
    );
    const activeStaffCount = kinerjaStaf.filter(
        (staff) => staff.is_active,
    ).length;

    const applyFilters = (event) => {
        event.preventDefault();
        router.get(
            "/owner/kinerja-staf",
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <OwnerLayout title="Kinerja Staf">
            <div className="space-y-5">
                <section className="rounded-2xl bg-[#0A192F] p-6 text-white shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                            Performa tim
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold">
                            Peringkat berdasarkan transaksi selesai
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm text-white/70">
                            Staf dengan transaksi selesai terbanyak berada di
                            urutan teratas. Nilai transaksi menjadi pemecah
                            peringkat jika jumlahnya sama.
                        </p>
                    </div>
                    <div className="mt-5 grid shrink-0 grid-cols-2 gap-3 sm:mt-0">
                        <div className="rounded-xl bg-white/10 px-4 py-3">
                            <UsersIcon
                                className="h-5 w-5 text-[#D4AF37]"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-xl font-semibold">
                                {activeStaffCount}
                            </p>
                            <p className="text-xs text-white/70">Staf aktif</p>
                        </div>
                        <div className="rounded-xl bg-white/10 px-4 py-3">
                            <CheckCircleIcon
                                className="h-5 w-5 text-[#D4AF37]"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-xl font-semibold">
                                {totalCompleted.toLocaleString("id-ID")}
                            </p>
                            <p className="text-xs text-white/70">
                                Transaksi selesai
                            </p>
                        </div>
                    </div>
                </section>

                <form
                    onSubmit={applyFilters}
                    className="grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]"
                >
                    <label className="text-sm font-medium text-gray-600">
                        Dari tanggal
                        <input
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        />
                    </label>
                    <label className="text-sm font-medium text-gray-600">
                        Sampai tanggal
                        <input
                            type="date"
                            value={endDate}
                            onChange={(event) => setEndDate(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        />
                    </label>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-[#C5A059] px-4 py-2.5 text-sm font-semibold text-[#0A192F] transition hover:bg-[#D4AF37]"
                        >
                            Terapkan
                        </button>
                        <Link
                            href="/owner/kinerja-staf"
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Reset
                        </Link>
                    </div>
                </form>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
                        <div>
                            <h3 className="font-semibold text-[#0A192F]">
                                Papan peringkat
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Kinerja staf pada periode yang dipilih.
                            </p>
                        </div>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                            {kinerjaStaf.length} staf
                        </span>
                    </div>

                    {kinerjaStaf.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {kinerjaStaf.map((staff, index) => {
                                const initials = staff.nama
                                    .trim()
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((part) => part.charAt(0))
                                    .join("")
                                    .toUpperCase();
                                const rankStyle =
                                    rankStyles[index] ||
                                    "border-gray-200 bg-gray-50 text-gray-600";

                                return (
                                    <article
                                        key={staff.id}
                                        className="px-4 py-5 transition hover:bg-gray-50/70 sm:px-5"
                                    >
                                        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-4">
                                            <span
                                                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-sm font-bold ${rankStyle}`}
                                                aria-label={`Peringkat ${index + 1}`}
                                            >
                                                {String(index + 1).padStart(
                                                    2,
                                                    "0",
                                                )}
                                            </span>

                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A192F] text-sm font-semibold text-white sm:flex">
                                                    {initials}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-gray-900">
                                                        {staff.nama}
                                                    </p>
                                                    <p className="truncate text-sm text-gray-500">
                                                        @{staff.username}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xl font-bold text-[#0A192F]">
                                                    {staff.selesai}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    selesai
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center gap-3">
                                            <div
                                                className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"
                                                role="progressbar"
                                                aria-label={`Transaksi selesai oleh ${staff.nama}`}
                                                aria-valuemin="0"
                                                aria-valuemax={highestCompleted}
                                                aria-valuenow={staff.selesai}
                                            >
                                                <div
                                                    className={`h-full rounded-full ${
                                                        index === 0
                                                            ? "bg-[#C5A059]"
                                                            : "bg-[#0A192F]/70"
                                                    }`}
                                                    style={{
                                                        width: `${
                                                            (staff.selesai /
                                                                highestCompleted) *
                                                            100
                                                        }%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="shrink-0 text-xs text-gray-500">
                                                {staff.transaksi} transaksi
                                            </span>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                                            <span className="font-medium text-[#9A762E]">
                                                Nilai selesai:{" "}
                                                {formatRupiah(
                                                    staff.nilai_selesai,
                                                )}
                                            </span>
                                            <span>
                                                {staff.batal} dibatalkan
                                            </span>
                                            <span>
                                                {staff.barang_dikembalikan}{" "}
                                                barang kembali
                                            </span>
                                            <span
                                                className={
                                                    staff.is_active
                                                        ? "text-emerald-700"
                                                        : "text-gray-400"
                                                }
                                            >
                                                {staff.is_active
                                                    ? "Akun aktif"
                                                    : "Akun nonaktif"}
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="px-5 py-12 text-center">
                            <TrophyIcon
                                className="mx-auto h-10 w-10 text-gray-300"
                                aria-hidden="true"
                            />
                            <p className="mt-3 font-medium text-gray-700">
                                Belum ada data kinerja staf
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Coba pilih periode lain atau periksa kembali
                                setelah ada transaksi selesai.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </OwnerLayout>
    );
}
