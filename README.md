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

## Voucher RM10/gram

Pemain yang capai 3 mata dulu terus dapat voucher atas nama yang ditulis pada permulaan game. Tiada kod dan tiada nombor telefon.

**Cara staf terima voucher:** minta customer buka voucher pada telefon mereka (bukan screenshot), tekan **Gunakan voucher** dan **Ya, gunakan sekarang**. Skrin bertukar kepada "Sudah digunakan" dengan tarikh dan masa. Selepas itu voucher tak boleh digunakan lagi.

- Satu browser dapat satu voucher. Customer yang tukar telefon, atau padam data browser, boleh menang voucher baru.
- Nama kedai, nilai tawaran dan tempoh sah (30 hari) diubah dalam `shared/voucher.ts`.
- Kalau database Neon sudah dibuat sebelum ini, jalankan `npm run db:migrate` sekali lagi. Jadual lama `vouchers` dan `staf_cubaan` (kalau ada) tidak lagi digunakan dan tidak dipadam.

## Pasang Dato Aliff Syukri sebagai pencabar

Game bermula dengan watak kartun Rimau Som. Untuk guna Dato Aliff Syukri yang sebenar:

1. Dapatkan kebenaran bertulis beliau atau pengurusannya: guna nama, wajah dan video dalam game ini, untuk jenama mana, dan berapa lama.
2. Rakam enam klip:

| Fail dalam `public/pencabar/` | Aksi | Panjang |
| --- | --- | --- |
| `tenang.mp4` | Pandang kamera, sedia nak lawan (dimainkan berulang) | 3-5 saat |
| `batu.mp4` | Tunjuk batu | 1-2 saat |
| `gunting.mp4` | Tunjuk gunting | 1-2 saat |
| `kertas.mp4` | Tunjuk kertas | 1-2 saat |
| `menang.mp4` | Raikan bila beliau menang perlawanan | 2-4 saat |
| `kalah.mp4` | Reaksi bila beliau kalah perlawanan | 2-4 saat |

3. Dalam `src/pencabar.config.ts`, tukar `GUNA_DATO_ALIFF` kepada `true`.

Tip rakaman: bingkai segi empat sama (contoh 720x720), kamera dan lampu tak berubah antara klip, dan **tangan sudah menunjukkan pilihan dari frame pertama** supaya keputusan nampak serentak. Klip dimainkan tanpa suara. Sasarkan bawah 1 MB setiap klip. Foto (.jpg, .png, .webp) pun boleh; ubah nama fail dalam config.
"# oh-som-game" 
