/** Tetapan voucher. Ubah di sini sahaja. */
export const VOUCHER = {
  kedai: 'Siti Jewels',
  tawaran: 'OFF RM7 @ EXTRA TRADE IN RM5',
  /** Hari terakhir voucher sah (tahun-bulan-hari, waktu Malaysia). Selepas ini voucher baru tidak lagi dikeluarkan. */
  sahSehingga: '2027-01-01',
}

/** Tengah malam selepas hari terakhir, waktu Malaysia. */
export const saatLuput = () => new Date(Date.parse(`${VOUCHER.sahSehingga}T00:00:00+08:00`) + 864e5)
export const promoTamat = () => Date.now() >= saatLuput().getTime()

export interface Voucher {
  matchId: string
  nama: string
  tawaran: string
  /** Voucher tamat pada saat ini (tengah malam selepas hari terakhir, waktu Malaysia). */
  luput: string
  ditebus: string | null
}

const hari = new Intl.DateTimeFormat('ms-MY', { dateStyle: 'long', timeZone: 'Asia/Kuala_Lumpur' })
const masa = new Intl.DateTimeFormat('ms-MY', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' })
export const hariTerakhir = (luput: string) => hari.format(new Date(luput).getTime() - 1)
export const tarikhMasa = (t: string) => masa.format(new Date(t))
export const sudahLuput = (v: Voucher) => new Date(v.luput).getTime() <= Date.now()
