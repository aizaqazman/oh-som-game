import type { Pilihan } from '../shared/permainan.js'

export type Aksi = 'tenang' | 'semangat' | Pilihan | 'menang' | 'kalah'

export interface Pencabar {
  nama: string
  /** Nama ringkas di sebelah bola mata. */
  namaPendek: string
  /** Fail dalam folder public/. Boleh .mp4, .webm, .jpg, .png atau .webp. null = guna watak kartun.
   *  Hanya `tenang` wajib; aksi yang tiada fail akan guna `tenang`. Gambar pegun digerakkan oleh game ikut dialog. */
  media: ({ tenang: string } & Partial<Record<Aksi, string>>) | null
}

/**
 * Dato Aliff Syukri ialah duta rasmi Siti Jewels. Tukar kepada false untuk guna watak kartun Rimau Som
 * (contohnya bila tempoh duta tamat). Sebelum guna gambar atau dialog baru, pastikan:
 *  1. Dato Aliff Syukri (atau pengurusannya) beri kebenaran bertulis untuk nama, wajah dan dialog (src/dialog.ts), dan
 *  2. gambar atau klip yang diluluskan beliau ada dalam public/pencabar/
 */
const GUNA_DATO_ALIFF: boolean = true

const datoAliff: Pencabar = {
  nama: 'Dato Aliff Syukri',
  namaPendek: 'Dato',
  media: {
    tenang: '/pencabar/tenang.webp',
    semangat: '/pencabar/semangat.webp',
    menang: '/pencabar/menang.webp', // pencabar menang (customer kalah)
    kalah: '/pencabar/kalah.webp', // pencabar kalah (customer menang)
  },
}

const rimauSom: Pencabar = { nama: 'Rimau Som', namaPendek: 'Rimau', media: null }

export const pencabar: Pencabar = GUNA_DATO_ALIFF ? datoAliff : rimauSom
