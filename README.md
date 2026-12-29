# Oh Som!

Game batu, gunting, kertas. Pemain lawan seorang pencabar; siapa dapat 3 mata dulu, dia menang.

- Frontend: React + TypeScript (Vite), folder `src/`
- Backend: Node.js + Express, folder `server/` (Vercel masuk melalui `api/index.ts`)
- Database: Neon Postgres, skema dalam `db/schema.sql`

Pencabar pilih secara rawak **di server**, peluang sama rata untuk ketiga-tiga pilihan. Skor juga disimpan di server, jadi pemain tak boleh ubah keputusan melalui browser.

## Jalankan di komputer

Perlu Node.js 22 ke atas.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Tanpa `DATABASE_URL`, game guna database tempatan dalam `.data/`, jadi boleh terus cuba.

`npm test` menjalankan ujian peraturan dan API.

## Sediakan Neon

1. Buat projek di https://console.neon.tech dan salin connection string (pilih **Pooled connection**).
2. Salin `.env.example` kepada `.env`, tampal pada `DATABASE_URL=`.
3. Jalankan sekali: `npm run db:migrate`

## Deploy ke Vercel

1. Muat naik folder ini ke repo GitHub (`.env` memang tidak ikut).
2. Di Vercel: **Add New > Project**, pilih repo itu. Framework dikesan sebagai Vite; tetapan lain biarkan.
3. Tambah Environment Variable `DATABASE_URL` dengan nilai yang sama.
4. Tekan **Deploy**.
5. Uji: main satu perlawanan sampai menang, kemudian semak nama di papan juara.

## Voucher

Pemain yang capai 3 mata dulu dapat voucher **OFF RM10 / EXTRA RM5** atas nama yang ditulis pada permulaan game. Tiada kod dan tiada nombor telefon. Semua voucher sah sehingga 1 Januari 2027; selepas itu game masih boleh dimain, tapi voucher baru tidak dikeluarkan.

**Cara staf terima voucher:** minta customer buka voucher pada telefon mereka (bukan screenshot), tekan **Gunakan voucher** dan **Ya, gunakan sekarang**. Skrin bertukar kepada "Sudah digunakan" dengan tarikh dan masa. Selepas itu voucher tak boleh digunakan lagi.

- Satu browser dapat satu voucher. Customer yang tukar telefon, atau padam data browser, boleh menang voucher baru.
- Nama kedai, ayat tawaran dan tarikh akhir diubah dalam `shared/voucher.ts`.
- Kalau database Neon sudah dibuat sebelum ini, jalankan `npm run db:migrate` sekali lagi. Jadual lama `vouchers` dan `staf_cubaan` (kalau ada) tidak lagi digunakan dan tidak dipadam.

## Dialog pencabar

Ayat dan reaksi diubah dalam `src/dialog.ts`. Watak bergerak ikut aksi setiap dialog.

## Gambar Dato Aliff Syukri

Pencabar ialah Dato Aliff Syukri, duta rasmi Siti Jewels. Empat reaksi ada dalam `public/pencabar/`: `tenang`, `semangat`, `menang`, `kalah` (.webp, latar lutsinar).

- Pastikan beliau atau pengurusannya meluluskan gambar dan setiap ayat dalam `src/dialog.ts`.
- Untuk tukar gambar, gantikan fail dengan nama yang sama.
- Bila tempoh duta tamat, tukar `GUNA_DATO_ALIFF` kepada `false` dalam `src/pencabar.config.ts` dan padam gambar dalam `public/pencabar/`. Game kembali kepada kartun Rimau Som.

## Warna dan logo

Warna emerald dan emas ada di bahagian atas `src/gaya.css` (`--emerald`, `--emas`, `--dakwat`, `--hijau`). Logo header ialah `public/logo-siti-jewels.png`.

## Tangan 3D

`public/tangan-pemain.webp` dan `public/tangan-lawan.webp` ialah model 3D yang dirender awal, 9 bingkai setiap satu (batu, jari membuka ke gunting, jari membuka ke kertas). Telefon hanya memaparkan gambar, jadi game kekal ringan. Kelajuan gerakan jari ada dalam `src/komponen/Tangan3D.tsx` (`LAJU`).
