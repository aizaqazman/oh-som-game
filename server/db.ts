import { neon } from '@neondatabase/serverless'

export type Baris = Record<string, unknown>
export type Query = (sql: string, params?: unknown[]) => Promise<Baris[]>

let aktif: Query | undefined

/** Digunakan oleh server tempatan dan ujian untuk pasang database lain. */
export function pasangDb(q: Query) {
  aktif = q
}

export function sambungNeon(url: string): Query {
  const sql = neon(url)
  return async (teks, params = []) => (await sql.query(teks, params)) as Baris[]
}

export const query: Query = (sql, params) => {
  if (!aktif) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL belum ditetapkan')
    aktif = sambungNeon(url)
  }
  return aktif(sql, params)
}
