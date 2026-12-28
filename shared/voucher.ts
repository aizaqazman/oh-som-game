/** Tetapan voucher. Ubah di sini sahaja. */
export const VOUCHER = {
  kedai: 'Siti Jewels',
  tawaran: 'RM10/gram',
  /** Berapa hari voucher boleh digunakan selepas menang. */
  hariSah: 30,
} as const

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
