import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

const statusLabels = {
    pending: "Menunggu",
    proses: "Proses",
    sewa: "Disewa",
    selesai: "Selesai",
    batal: "Batal",
};

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

export default function TransactionsIndex({
    transaksis,
    filters,
    staffOptions,
}) {
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");
    const [staffId, setStaffId] = useState(filters.staff_id || "");
    const [status, setStatus] = useState(filters.status || "");
    const [search, setSearch] = useState(filters.search || "");

    const exportPdf = () => {
        const params = new URLSearchParams();
        Object.entries({
            start_date: startDate,
            end_date: endDate,
            staff_id: staffId,
            status,
            search,
        }).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        window.open(
            `/owner/laporan/transaksi/export-pdf?${params.toString()}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const applyFilters = (event) => {
        event.preventDefault();
        router.get(
            "/owner/transaksi",
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
                staff_id: staffId || undefined,
                status: status || undefined,
                search: search || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <OwnerLayout title="Pemantauan Transaksi">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Laporan Transaksi
                        </h2>
                        <p className="text-sm text-gray-500">
                            Unduh PDF menggunakan filter yang dipilih.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={exportPdf}
                        className="rounded-lg bg-[#C5A059] px-4 py-2 font-medium text-[#0A192F] hover:bg-[#D4AF37]"
                    >
                        Unduh PDF
                    </button>
                </div>

                <form
                    onSubmit={applyFilters}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
                >
                    <label className="text-sm text-gray-600">
                        Cari kode atau pelanggan
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                            placeholder="Contoh: TRX-001"
                        />
                    </label>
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
                    <label className="text-sm text-gray-600">
                        Status
                        <select
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        >
                            <option value="">Semua status</option>
                            {Object.entries(statusLabels).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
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
                            href="/owner/transaksi"
                            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
                        >
                            Reset
                        </Link>
                    </div>
                </form>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0A192F] text-left text-xs uppercase text-white">
                                <tr>
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Pelanggan</th>
                                    <th className="px-4 py-3">Staf</th>
                                    <th className="px-4 py-3">Tanggal sewa</th>
                                    <th className="px-4 py-3">Batas kembali</th>
                                    <th className="px-4 py-3">Nilai sewa</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {transaksis.data.length > 0 ? (
                                    transaksis.data.map((transaction) => (
                                        <tr key={transaction.id}>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-[#9A762E]">
                                                {transaction.kode}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-800">
                                                {transaction.pelanggan}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {transaction.staf}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                                {transaction.tgl_sewa}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                                {transaction.tgl_kembali}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-800">
                                                {formatRupiah(transaction.total)}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {statusLabels[transaction.status] ||
                                                    transaction.status}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <Link
                                                    href={`/owner/transaksi/${transaction.id}`}
                                                    className="font-medium text-[#9A762E] hover:underline"
                                                >
                                                    Lihat
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="px-4 py-10 text-center text-sm text-gray-500"
                                        >
                                            Tidak ada transaksi untuk filter
                                            tersebut.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm">
                        <span className="text-gray-500">
                            {transaksis.from || 0}–{transaksis.to || 0} dari{" "}
                            {transaksis.total}
                        </span>
                        <div className="flex gap-1">
                            {transaksis.links.map((link, index) => (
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
