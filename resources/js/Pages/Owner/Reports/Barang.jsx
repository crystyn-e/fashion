import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const statusLabels = {
    tersedia: "Tersedia",
    disewa: "Disewa",
    maintenance: "Maintenance",
};

export default function ReportBarang({ barangs = [], kategoris = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || "");
    const [kategori, setKategori] = useState(filters.kategori || "");
    const [status, setStatus] = useState(filters.status || "");

    const applyFilters = (event) => {
        event.preventDefault();
        router.get(
            "/owner/laporan/barang",
            {
                search: search || undefined,
                kategori: kategori || undefined,
                status: status || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const exportPdf = () => {
        const params = new URLSearchParams();
        Object.entries({ search, kategori, status }).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        window.open(
            `/owner/laporan/barang/export-pdf?${params.toString()}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const totalPendapatan = barangs.reduce(
        (total, barang) => total + Number(barang.total_pendapatan || 0),
        0,
    );
    const totalStok = barangs.reduce(
        (total, barang) => total + Number(barang.stok || 0),
        0,
    );

    return (
        <OwnerLayout title="Laporan Barang">
            <div className="space-y-5">
                <section className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Laporan Barang
                        </h2>
                        <p className="text-sm text-gray-500">
                            Ringkasan stok, penyewaan, dan nilai sewa koleksi.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={exportPdf}
                        className="rounded-lg bg-[#C5A059] px-4 py-2 font-medium text-[#0A192F] hover:bg-[#D4AF37]"
                    >
                        Unduh PDF
                    </button>
                </section>

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                        { label: "Jenis barang", value: barangs.length },
                        { label: "Total stok", value: totalStok },
                        {
                            label: "Nilai sewa tercatat",
                            value: formatRupiah(totalPendapatan),
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <p className="text-sm text-gray-500">{item.label}</p>
                            <p className="mt-2 text-xl font-semibold text-gray-900">
                                {typeof item.value === "number"
                                    ? item.value.toLocaleString("id-ID")
                                    : item.value}
                            </p>
                        </div>
                    ))}
                </section>

                <form
                    onSubmit={applyFilters}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <label className="text-sm text-gray-600">
                        Cari kode atau nama barang
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                            placeholder="Contoh: BRG-001"
                        />
                    </label>
                    <label className="text-sm text-gray-600">
                        Kategori
                        <select
                            value={kategori}
                            onChange={(event) => setKategori(event.target.value)}
                            className="mt-1 w-full rounded-lg border-gray-300"
                        >
                            <option value="">Semua kategori</option>
                            <option value="-">Tanpa kategori</option>
                            {kategoris.map((name) => (
                                <option key={name} value={name}>
                                    {name}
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
                            href="/owner/laporan/barang"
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
                                    <th className="px-4 py-3">Barang</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Ukuran / warna</th>
                                    <th className="px-4 py-3">Harga sewa</th>
                                    <th className="px-4 py-3">Stok</th>
                                    <th className="px-4 py-3">Total disewa</th>
                                    <th className="px-4 py-3">Pendapatan</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {barangs.length > 0 ? (
                                    barangs.map((barang) => (
                                        <tr key={barang.id}>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-[#9A762E]">
                                                {barang.kode_barang}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                {barang.nama_barang}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {barang.kategori}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {barang.ukuran} / {barang.warna}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                                {formatRupiah(barang.harga_sewa)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {barang.stok}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {barang.total_disewa}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                                                {formatRupiah(
                                                    barang.total_pendapatan,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700">
                                                {statusLabels[barang.status] ||
                                                    barang.status}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="px-4 py-10 text-center text-sm text-gray-500"
                                        >
                                            Tidak ada barang untuk filter
                                            tersebut.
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
