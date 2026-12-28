import type { Aksi } from './pencabar.config.js'

export interface Babak {
  aksi: Aksi
  ayat: string
}

/** Semua ayat pencabar. Ubah di sini sahaja. */
export const DIALOG = {
  /** Muka depan, dimainkan satu demi satu. */
  mula: [
    { aksi: 'tenang', ayat: 'Saya nak bagi voucher Year End Sale ni, tapi mintak maaf cakap… lawan osom dulu dengan saya!' },
    { aksi: 'semangat', ayat: 'Tekan button Mula sekarang. Kalah jangan nangis!' },
  ] as Babak[],
  customerKalah: { aksi: 'menang', ayat: 'Sorry lah, saya menang pulak. Tekan Lawan Balik kalau nak repeat!' } as Babak,
  customerMenang: { aksi: 'kalah', ayat: 'Dah lah! Menang nasib je tu! Pegi lah claim voucher dekat bawah.' } as Babak,
  /** Selepas tarikh promosi tamat. */
  customerMenangTanpaVoucher: { aksi: 'kalah', ayat: 'Dah lah! Menang nasib je tu!' } as Babak,
}
