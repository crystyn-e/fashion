import OwnerLayout from "@/Layouts/OwnerLayout";
import { router } from "@inertiajs/react";
import { useState } from "react";

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

export default function ReportPendapatan({
    transaksis = [],
    totalPendapatan = 0,
    filters = {},
}) {
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");

    const applyFilters = (event) => {
        event.preventDefault();
        router.get(
            "/owner/laporan/pendapatan",
            {
                start_date: startDate || undefined,
                end_date: endDate || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const downloadPdf = () => {
        const params = new URLSearchParams({
            start_date: startDate,
            end_date: endDate,
        });

        window.open(
            `/owner/laporan/pendapatan/export-pdf?${params.toString()}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    return (
        <OwnerLayout title="Laporan Pendapatan">
            <div className="space-y-5">
                <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div>
                        <p className="text-sm text-gray-500">
                            Pendapatan transaksi selesai pada periode terpilih
                        </p>
                        <p className="mt-1 text-3xl font-bold text-[#0A192F]">
                            {formatRupiah(totalPendapatan)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            Berdasarkan total transaksi berstatus selesai dan
                            tanggal transaksi dibuat, bukan catatan kas masuk.
                        </p>
                    </div>
                </section>

                <form
                    onSubmit={applyFilters}
                    className="grid grid-cols-1 items-end gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-3"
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
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-[#C5A059] px-4 py-2 font-medium text-[#0A192F]"
                        >
                            Terapkan
                        </button>
                        <button
                            type="button"
                            onClick={downloadPdf}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
                        >
                            Unduh PDF
                        </button>
                    </div>
                </form>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-200 px-5 py-4">
                        <h2 className="font-semibold text-gray-900">
                            Transaksi selesai
                        </h2>
                        <p className="text-sm text-gray-500">
                            {transaksis.length} transaksi pada periode ini
                        </p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#0A192F] text-left text-xs uppercase text-white">
                                <tr>
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Pelanggan</th>
                                    <th className="px-4 py-3">Staf</th>
                                    <th className="px-4 py-3">
                                        Tanggal transaksi
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Nilai
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {transaksis.length > 0 ? (
                                    transaksis.map((transaction) => (
                                        <tr key={transaction.kode_transaksi}>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-[#9A762E]">
                                                {transaction.kode_transaksi}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-800">
                                                {transaction.pelanggan}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {transaction.staf}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                                                {transaction.tanggal}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-gray-900">
                                                {formatRupiah(
                                                    transaction.nilai,
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="px-4 py-10 text-center text-sm text-gray-500"
                                        >
                                            Tidak ada transaksi selesai pada
                                            periode ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </OwnerLayout>
    );
}
