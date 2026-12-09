import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link, router } from "@inertiajs/react";
import {
    ArrowPathIcon,
    CheckCircleIcon,
    ClipboardDocumentListIcon,
    ClockIcon,
    ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const metricCards = [
    {
        label: "Transaksi bulan ini",
        key: "transaksi_periode",
        Icon: ClipboardDocumentListIcon,
        color: "bg-sky-50 text-sky-700",
    },
    {
        label: "Transaksi selesai",
        key: "selesai_periode",
        Icon: CheckCircleIcon,
        color: "bg-emerald-50 text-emerald-700",
    },
    {
        label: "Sewa aktif",
        key: "sewa_aktif",
        Icon: ArrowPathIcon,
        color: "bg-amber-50 text-amber-700",
    },
    {
        label: "Terlambat kembali",
        key: "terlambat",
        Icon: ExclamationTriangleIcon,
        color: "bg-rose-50 text-rose-700",
    },
];

const activityLabels = {
    transaksi_dibuat: "Transaksi dibuat",
    barang_diambil: "Barang diambil",
    transaksi_dibatalkan: "Transaksi dibatalkan",
    pengembalian_diproses: "Pengembalian diproses",
};

export default function Dashboard({ stats }) {
    useEffect(() => {
        const refresh = window.setInterval(() => {
            router.reload({ only: ["stats"], preserveState: true });
        }, 60000);

        return () => window.clearInterval(refresh);
    }, []);

    return (
        <OwnerLayout title="Dashboard Owner">
            <div className="space-y-6">
                <section className="overflow-hidden rounded-2xl bg-[#0A192F] p-6 text-white shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                            Ringkasan bulan ini
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                            {formatRupiah(stats.pendapatan_bulan_ini)}
                        </h2>
                        <p className="mt-2 text-sm text-white/70">
                            Pendapatan dari {stats.transaksi_selesai_bulan_ini}{" "}
                            transaksi selesai sejak awal bulan.
                        </p>
                    </div>
                    <Link
                        href="/owner/laporan/pendapatan"
                        className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#C5A059] px-4 py-2.5 text-sm font-semibold text-[#0A192F] transition hover:bg-[#D4AF37] sm:mt-0"
                    >
                        Lihat laporan pendapatan
                    </Link>
                </section>

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {metricCards.map(({ label, key, Icon, color }) => (
                        <article
                            key={key}
                            className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <span
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${color}`}
                            >
                                <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-sm text-gray-500">{label}</p>
                                <p className="mt-1 text-2xl font-semibold text-[#0A192F]">
                                    {Number(stats[key] || 0).toLocaleString(
                                        "id-ID",
                                    )}
                                </p>
                            </div>
                        </article>
                    ))}
                </section>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                            <div>
                                <h3 className="font-semibold text-[#0A192F]">
                                    Perlu perhatian
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Pengembalian yang jatuh tempo atau terlambat.
                                </p>
                                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                                    <ClockIcon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    {stats.jatuh_tempo_hari_ini} kembali hari ini
                                </span>
                            </div>
                            <Link
                                href="/owner/transaksi?status=sewa"
                                className="text-sm font-semibold text-[#9A762E] hover:underline"
                            >
                                Lihat semua
                            </Link>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {stats.perlu_perhatian.length > 0 ? (
                                stats.perlu_perhatian.map((transaction) => (
                                    <Link
                                        key={transaction.id}
                                        href={`/owner/transaksi/${transaction.id}`}
                                        className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-50"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-[#0A192F]">
                                                {transaction.kode}
                                            </p>
                                            <p className="mt-1 truncate text-sm text-gray-500">
                                                {transaction.pelanggan} ·{" "}
                                                {transaction.staf}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-sm text-gray-600">
                                                {transaction.tgl_kembali}
                                            </p>
                                            <p
                                                className={
                                                    transaction.terlambat_hari
                                                        ? "text-red-600"
                                                        : "text-amber-700"
                                                }
                                            >
                                                {transaction.terlambat_hari
                                                    ? `${transaction.terlambat_hari} hari terlambat`
                                                    : "Kembali hari ini"}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <p className="px-5 py-8 text-center text-sm text-gray-500">
                                    Tidak ada pengembalian yang perlu
                                    diperhatikan.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                            <div>
                                <h3 className="font-semibold text-[#0A192F]">
                                    Aktivitas terbaru
                                </h3>
                                <p className="mt-1 text-xs text-gray-500">
                                    Lima aktivitas terakhir.
                                </p>
                            </div>
                            <Link
                                href="/owner/aktivitas"
                                className="text-sm font-semibold text-[#9A762E] hover:underline"
                            >
                                Lihat semua
                            </Link>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {stats.aktivitas_terbaru.length > 0 ? (
                                stats.aktivitas_terbaru.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="px-5 py-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {activityLabels[
                                                        activity.aksi
                                                    ] || activity.aksi}
                                                </p>
                                                <p className="mt-1 text-sm text-gray-500">
                                                    {activity.nama_pelaku}
                                                    {activity.keterangan
                                                        ? ` · ${activity.keterangan}`
                                                        : ""}
                                                </p>
                                                {activity.kode_transaksi && (
                                                    <p className="mt-1 text-xs font-medium text-[#9A762E]">
                                                        {activity.kode_transaksi}
                                                    </p>
                                                )}
                                            </div>
                                            <time className="shrink-0 text-xs text-gray-500">
                                                {activity.created_at}
                                            </time>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="px-5 py-8 text-center text-sm text-gray-500">
                                    Belum ada aktivitas tercatat.
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </OwnerLayout>
    );
}
