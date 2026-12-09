import OwnerLayout from "@/Layouts/OwnerLayout";
import { Link } from "@inertiajs/react";

const formatRupiah = (value) =>
    `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const activityLabels = {
    transaksi_dibuat: "Transaksi dibuat",
    barang_diambil: "Barang diambil",
    transaksi_dibatalkan: "Transaksi dibatalkan",
    pengembalian_diproses: "Pengembalian diproses",
};

export default function TransactionsShow({ transaksi }) {
    return (
        <OwnerLayout title={`Detail ${transaksi.kode}`}>
            <div className="space-y-6">
                <Link
                    href="/owner/transaksi"
                    className="inline-flex text-sm font-medium text-[#9A762E] hover:underline"
                >
                    ← Kembali ke transaksi
                </Link>

                <section className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2 xl:grid-cols-4">
                    <div>
                        <p className="text-xs text-gray-500">Pelanggan</p>
                        <p className="font-medium text-gray-900">
                            {transaksi.pelanggan}
                        </p>
                        {transaksi.no_telepon && (
                            <p className="text-sm text-gray-600">
                                {transaksi.no_telepon}
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Staf pembuat</p>
                        <p className="font-medium text-gray-900">
                            {transaksi.staf}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Status</p>
                        <p className="font-medium capitalize text-gray-900">
                            {transaksi.status}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Jadwal</p>
                        <p className="text-sm text-gray-900">
                            {transaksi.tgl_sewa} — {transaksi.tgl_harus_kembali}
                        </p>
                        <p className="text-sm text-gray-600">
                            Kembali: {transaksi.tgl_kembali || "Belum kembali"}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Nilai sewa</p>
                        <p className="font-medium text-gray-900">
                            {formatRupiah(transaksi.total_harga)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">DP</p>
                        <p className="font-medium text-gray-900">
                            {formatRupiah(transaksi.dp)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">
                            Sisa pembayaran
                        </p>
                        <p className="font-medium text-gray-900">
                            {formatRupiah(transaksi.sisa_pembayaran)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Denda tercatat</p>
                        <p className="font-medium text-gray-900">
                            {formatRupiah(transaksi.denda)}
                        </p>
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <h2 className="border-b border-gray-200 px-5 py-4 font-semibold text-gray-900">
                        Barang dalam transaksi
                    </h2>
                    <div className="divide-y divide-gray-100">
                        {transaksi.barang.length > 0 ? (
                            transaksi.barang.map((item, index) => (
                                <div
                                    key={`${item.nama}-${index}`}
                                    className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {item.nama}
                                        </p>
                                        <p className="text-gray-500">
                                            Ukuran: {item.ukuran}
                                        </p>
                                        {item.kondisi && (
                                            <p className="text-gray-500">
                                                Kondisi: {item.kondisi}
                                            </p>
                                        )}
                                    </div>
                                    <span className="capitalize text-gray-600">
                                        {item.status_kembali === "sudah"
                                            ? "Sudah kembali"
                                            : "Belum kembali"}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="px-5 py-8 text-center text-sm text-gray-500">
                                Tidak ada detail barang.
                            </p>
                        )}
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <h2 className="border-b border-gray-200 px-5 py-4 font-semibold text-gray-900">
                        Riwayat aktivitas
                    </h2>
                    <div className="divide-y divide-gray-100">
                        {transaksi.aktivitas.length > 0 ? (
                            transaksi.aktivitas.map((activity) => (
                                <div key={activity.id} className="px-5 py-4">
                                    <div className="flex flex-wrap justify-between gap-2">
                                        <p className="font-medium text-gray-900">
                                            {activityLabels[activity.aksi] ||
                                                activity.aksi}
                                        </p>
                                        <time className="text-sm text-gray-500">
                                            {activity.created_at}
                                        </time>
                                    </div>
                                    <p className="mt-1 text-sm text-gray-600">
                                        {activity.nama_pelaku}
                                        {activity.keterangan
                                            ? ` · ${activity.keterangan}`
                                            : ""}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="px-5 py-8 text-center text-sm text-gray-500">
                                Belum ada riwayat aktivitas.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </OwnerLayout>
    );
}
