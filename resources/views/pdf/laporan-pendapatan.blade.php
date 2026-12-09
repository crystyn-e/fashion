<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <style>
        @page {
            margin: 30px 32px 55px;
        }

        body {
            color: #1f2937;
            font-family: "DejaVu Sans", sans-serif;
            font-size: 9px;
        }

        .header {
            border-bottom: 2px solid #c5a059;
            margin-bottom: 14px;
            padding-bottom: 12px;
            width: 100%;
        }

        .logo {
            height: 58px;
            width: 58px;
        }

        .title {
            color: #0a192f;
            font-size: 18px;
            font-weight: bold;
            margin: 0 0 5px;
        }

        .muted {
            color: #6b7280;
        }

        .meta {
            text-align: right;
        }

        .meta p {
            margin: 3px 0;
        }

        .summary {
            margin-bottom: 12px;
            width: 100%;
        }

        .summary td {
            background: #f8fafc;
            border: 1px solid #d1d5db;
            padding: 8px;
        }

        .report {
            border-collapse: collapse;
            table-layout: fixed;
            width: 100%;
        }

        .report th,
        .report td {
            border: 1px solid #d1d5db;
            padding: 6px 5px;
            vertical-align: top;
            word-wrap: break-word;
        }

        .report th {
            background: #0a192f;
            color: #fff;
            font-size: 8px;
            text-align: center;
        }

        .report tbody tr:nth-child(even) {
            background: #f8fafc;
        }

        .numeric {
            text-align: right;
            white-space: nowrap;
        }

        .empty {
            color: #6b7280;
            padding: 20px;
            text-align: center;
        }

        .footer {
            border-top: 1px solid #cbd5e1;
            bottom: -34px;
            color: #6b7280;
            font-size: 8px;
            left: 0;
            padding-top: 7px;
            position: fixed;
            right: 0;
        }

        tr {
            page-break-inside: avoid;
        }
    </style>
</head>
<body>
    <table class="header">
        <tr>
            <td style="width: 70px;">
                <img class="logo" src="{{ $logo }}" alt="Boesa Fashion">
            </td>
            <td>
                <h1 class="title">Laporan Pendapatan</h1>
                <div class="muted">Rentang tanggal: {{ $startDate }} - {{ $endDate }}</div>
                <div class="muted">Dasar perhitungan: tanggal transaksi dibuat dan status selesai.</div>
            </td>
            <td class="meta" style="width: 170px;">
                <p><strong>Nomor dokumen</strong></p>
                <p>{{ $documentNumber }}</p>
                <p>{{ $printedAt }}</p>
            </td>
        </tr>
    </table>

    <table class="summary">
        <tr>
            <td><strong>Jumlah transaksi selesai:</strong> {{ $transaksis->count() }}</td>
            <td><strong>Total nilai transaksi:</strong> Rp {{ number_format($totalPendapatan, 0, ',', '.') }}</td>
        </tr>
    </table>

    <table class="report">
        <thead>
            <tr>
                <th style="width: 5%;">No</th>
                <th style="width: 18%;">Kode Transaksi</th>
                <th style="width: 22%;">Pelanggan</th>
                <th style="width: 22%;">Staf</th>
                <th style="width: 15%;">Tanggal Transaksi</th>
                <th style="width: 18%;">Nilai</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($transaksis as $index => $transaksi)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ $transaksi['kode_transaksi'] }}</td>
                    <td>{{ $transaksi['pelanggan'] }}</td>
                    <td>{{ $transaksi['staf'] }}</td>
                    <td>{{ $transaksi['tanggal'] }}</td>
                    <td class="numeric">Rp {{ number_format($transaksi['nilai'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" class="empty">Tidak ada transaksi selesai pada periode ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        <div>Waktu cetak: {{ $printedAt }}</div>
        <div>Nilai ini bukan catatan kas masuk berdasarkan tanggal pembayaran.</div>
    </div>
</body>
</html>
