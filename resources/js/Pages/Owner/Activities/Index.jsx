import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

const activityLabels = {
    transaksi_dibuat: "Transaksi dibuat",
    barang_diambil: "Barang diambil",
    transaksi_dibatalkan: "Transaksi dibatalkan",
    pengembalian_diproses: "Pengembalian diproses",
};

export default function ActivitiesIndex({ aktivitas, filters, staffOptions }) {
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");
    const [staffId, setStaffId] = useState(filters.staff_id || "");

    const applyFilters = (event) => {
        event.preventDefault();
        router.get(
            "/owner/aktivitas",
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
                staff_id: staffId || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <OwnerLayout title="Aktivitas Staf">
            <div className="space-y-5">
                <form
                    onSubmit={applyFilters}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <label className="text-sm text-gray-600">
                        Dari tanggal
                        <input
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        />
                    </label>
                    <label className="text-sm text-gray-600">
                        Sampai tanggal
                        <input
                            type="date"
                            value={endDate}
                            onChange={(event) => setEndDate(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        />
                    </label>
                    <label className="text-sm text-gray-600">
                        Staf
                        <select
                            value={staffId}
                            onChange={(event) => setStaffId(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        >
                            <option value="">Semua staf</option>
                            {staffOptions.map((staff) => (
                                <option key={staff.id} value={staff.id}>
                                    {staff.nama}
                                    {staff.is_active ? "" : " (nonaktif)"}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="flex items-end gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-[#C5A059] px-4 py-2 font-medium text-[#0A192F]"
                        >
                            Filter
                        </button>
                        <Link
                            href="/owner/aktivitas"
                            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
                        >
                            Reset
                        </Link>
                    </div>
                </form>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="divide-y divide-gray-100">
                        {aktivitas.data.length > 0 ? (
                            aktivitas.data.map((activity) => (
                                <div
                                    key={activity.id}
                                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {activityLabels[activity.aksi] ||
                                                activity.aksi}
                                            {activity.kode_transaksi && (
                                                <span className="ml-2 font-mono text-sm text-[#9A762E]">
                                                    {activity.kode_transaksi}
                                                </span>
                                            )}
                                        </p>
                                        <p className="mt-1 text-sm text-gray-600">
                                            {activity.nama_pelaku}
                                            {activity.keterangan
                                                ? ` · ${activity.keterangan}`
                                                : ""}
                                        </p>
                                        {activity.status_sesudah && (
                                            <p className="mt-1 text-xs text-gray-500">
                                                Status:{" "}
                                                {activity.status_sebelum || "—"}{" "}
                                                → {activity.status_sesudah}
                                                {activity.jumlah_barang
                                                    ? ` · ${activity.jumlah_barang} barang`
                                                    : ""}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <time className="text-sm text-gray-500">
                                            {activity.created_at}
                                        </time>
                                        {activity.transaksi_id && (
                                            <Link
                                                href={`/owner/transaksi/${activity.transaksi_id}`}
                                                className="text-sm font-medium text-[#9A762E] hover:underline"
                                            >
                                                Detail
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="px-5 py-10 text-center text-sm text-gray-500">
                                Belum ada aktivitas pada filter tersebut.
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm">
                        <span className="text-gray-500">
                            {aktivitas.from || 0}–{aktivitas.to || 0} dari{" "}
                            {aktivitas.total}
                        </span>
                        <div className="flex gap-1">
                            {aktivitas.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || "#"}
                                    preserveScroll
                                    className={`rounded border px-3 py-1 ${
                                        link.active
                                            ? "border-[#C5A059] bg-[#C5A059] text-[#0A192F]"
                                            : "border-gray-200 text-gray-600"
                                    } ${!link.url ? "pointer-events-none opacity-50" : ""}`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </OwnerLayout>
    );
}
