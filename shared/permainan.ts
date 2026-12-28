export const PILIHAN = ['batu', 'gunting', 'kertas'] as const
export type Pilihan = (typeof PILIHAN)[number]
export type Keputusan = 'menang' | 'kalah' | 'seri'
export type StatusLawan = 'aktif' | 'menang' | 'kalah'

/** Siapa dapat 3 mata dulu, dia menang. Seri tak dikira. */
export const MATA_MENANG = 3

const KALAHKAN: Record<Pilihan, Pilihan> = {
  batu: 'gunting',
  gunting: 'kertas',
  kertas: 'batu',
}

export const ialahPilihan = (x: unknown): x is Pilihan =>
  typeof x === 'string' && (PILIHAN as readonly string[]).includes(x)

/** Keputusan dari sudut pemain. */
export function kiraKeputusan(pemain: Pilihan, lawan: Pilihan): Keputusan {
  if (pemain === lawan) return 'seri'
  return KALAHKAN[pemain] === lawan ? 'menang' : 'kalah'
}

export interface MulaBalasan {
  matchId: string
  playerId: string
  nama: string
}

export interface PusinganBalasan {
  no: number
  pilihanPemain: Pilihan
  pilihanLawan: Pilihan
  keputusan: Keputusan
  skorPemain: number
  skorLawan: number
  pusinganSeterusnya: number
  status: StatusLawan
}

export interface Juara {
  nama: string
  menang: number
  main: number
}
