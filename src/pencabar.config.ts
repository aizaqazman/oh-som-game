import type { Pilihan } from '../shared/permainan.js'

export type Aksi = 'tenang' | Pilihan | 'menang' | 'kalah'

export interface Pencabar {
  nama: string
  /** Fail dalam folder public/. Boleh .mp4, .webm, .jpg, .png atau .webp. null = guna watak kartun. */
  media: Record<Aksi, string> | null
}

/**
 * Tukar kepada true selepas:
 *  1. Dato Aliff Syukri (atau pengurusannya) beri kebenaran bertulis, dan
 *  2. enam klip rakaman sebenar beliau ada dalam public/pencabar/
 */
const GUNA_DATO_ALIFF: boolean = false

const datoAliff: Pencabar = {
  nama: 'Dato Aliff Syukri',
  media: {
    tenang: '/pencabar/tenang.mp4',
    batu: '/pencabar/batu.mp4',
    gunting: '/pencabar/gunting.mp4',
    kertas: '/pencabar/kertas.mp4',
    menang: '/pencabar/menang.mp4', // aksi bila pencabar menang perlawanan
    kalah: '/pencabar/kalah.mp4', // aksi bila pencabar kalah perlawanan
  },
}

const rimauSom: Pencabar = { nama: 'Rimau Som', media: null }

export const pencabar: Pencabar = GUNA_DATO_ALIFF ? datoAliff : rimauSom
