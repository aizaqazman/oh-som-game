import type { Voucher } from '../shared/voucher.js'
import type { Juara, MulaBalasan, Pilihan, PusinganBalasan } from '../shared/permainan.js'

const KUNCI = 'ohsom.pemain'

export function bacaPemain(): { playerId?: string; nama: string } {
  try {
    const p = JSON.parse(localStorage.getItem(KUNCI) ?? '')
    return { playerId: p.playerId, nama: typeof p.nama === 'string' ? p.nama : '' }
  } catch {
    return { nama: '' }
  }
}

function simpanPemain(playerId: string, nama: string) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify({ playerId, nama }))
  } catch {
    /* mod peribadi: main tetap boleh, cuma nama tak diingati */
  }
}

async function minta<T>(laluan: string, badan?: unknown): Promise<T> {
  let r: Response
  try {
    r = await fetch(`/api${laluan}`, {
      signal: AbortSignal.timeout(12000),
      ...(badan !== undefined && {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(badan),
      }),
    })
  } catch {
    throw new Error('Tak dapat sambung ke server. Semak internet dan cuba lagi.')
  }
  const data = await r.json().catch(() => null)
  if (!r.ok || !data) throw new Error(data?.ralat ?? 'Server ada masalah. Cuba lagi sebentar.')
  return data as T
}

export async function mulaPerlawanan(nama: string) {
  const m = await minta<MulaBalasan>('/matches', { nama, playerId: bacaPemain().playerId })
  simpanPemain(m.playerId, m.nama)
  return m
}

export const mainPusingan = (matchId: string, no: number, pilihan: Pilihan) =>
  minta<PusinganBalasan>(`/matches/${matchId}/rounds`, { no, pilihan })

export const papanJuara = () => minta<Juara[]>('/leaderboard')

/** Kemenangan yang belum diambil vouchernya dan voucher sendiri diingati, supaya tak hilang bila halaman ditutup. */
const KUNCI_HADIAH = 'ohsom.voucher'
export interface Hadiah {
  matchId?: string
  voucher?: Voucher
}

export function bacaHadiah(): Hadiah {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_HADIAH) ?? '{}') as Hadiah
  } catch {
    return {}
  }
}

export function simpanHadiah(h: Hadiah) {
  try {
    localStorage.setItem(KUNCI_HADIAH, JSON.stringify(h))
  } catch {
    /* mod peribadi */
  }
}

export const ambilVoucher = (matchId: string) => minta<Voucher>(`/matches/${matchId}/voucher`, {})
export const tebusVoucher = (matchId: string) => minta<Voucher>(`/matches/${matchId}/voucher/tebus`, {})
