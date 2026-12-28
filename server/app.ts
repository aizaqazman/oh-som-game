import { randomInt } from 'node:crypto'
import express, { type NextFunction, type Request, type Response } from 'express'
import {
  ialahPilihan,
  kiraKeputusan,
  MATA_MENANG,
  PILIHAN,
  type Juara,
  type Keputusan,
  type MulaBalasan,
  type Pilihan,
  type PusinganBalasan,
  type StatusLawan,
} from '../shared/permainan.js'
import { query } from './db.js'
import { voucher } from './voucher.js'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const ialahUuid = (x: unknown): x is string => typeof x === 'string' && UUID.test(x)

function bersihkanNama(x: unknown): string | null {
  if (typeof x !== 'string') return null
  const nama = x.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim()
  const panjang = [...nama].length
  return panjang >= 2 && panjang <= 20 ? nama : null
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '4kb' }))
app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  next()
})

app.post('/api/matches', async (req, res) => {
  const nama = bersihkanNama(req.body?.nama)
  if (!nama) {
    res.status(400).json({ ralat: 'Nama mesti antara 2 hingga 20 huruf.' })
    return
  }

  let playerId: string | undefined
  if (ialahUuid(req.body?.playerId)) {
    const [p] = await query('UPDATE players SET nama = $2 WHERE id = $1 RETURNING id', [req.body.playerId, nama])
    playerId = p?.id as string | undefined
  }
  if (!playerId) {
    const [p] = await query('INSERT INTO players (nama) VALUES ($1) RETURNING id', [nama])
    playerId = p.id as string
  }

  const [m] = await query('INSERT INTO matches (player_id) VALUES ($1) RETURNING id', [playerId])
  const balasan: MulaBalasan = { matchId: m.id as string, playerId, nama }
  res.status(201).json(balasan)
})

app.post('/api/matches/:id/rounds', async (req, res) => {
  const { id } = req.params
  const { pilihan, no } = req.body ?? {}
  if (!ialahUuid(id) || !ialahPilihan(pilihan) || !Number.isInteger(no) || no < 1 || no > 30000) {
    res.status(400).json({ ralat: 'Pilihan tidak sah.' })
    return
  }

  // Pencabar pilih secara rawak di server: peluang sama rata, dan pilihan pemain tak mempengaruhinya.
  const lawan: Pilihan = PILIHAN[randomInt(PILIHAN.length)]
  const keputusan = kiraKeputusan(pilihan, lawan)

  // Satu query atomik. Klik berganda atau dua tab tak boleh kira pusingan yang sama dua kali.
  await query(
    `WITH m AS (
       UPDATE matches SET
         skor_pemain = skor_pemain + $3::int,
         skor_lawan = skor_lawan + $4::int,
         pusingan = pusingan + 1,
         status = CASE
           WHEN skor_pemain + $3::int >= $5::int THEN 'menang'
           WHEN skor_lawan + $4::int >= $5::int THEN 'kalah'
           ELSE 'aktif' END,
         tamat = CASE
           WHEN skor_pemain + $3::int >= $5::int OR skor_lawan + $4::int >= $5::int THEN now() END
       WHERE id = $1 AND pusingan = $2::int AND status = 'aktif'
       RETURNING id
     )
     INSERT INTO rounds (match_id, no, pilihan_pemain, pilihan_lawan, keputusan)
     SELECT id, $2::int, $6, $7, $8 FROM m`,
    [id, no, keputusan === 'menang' ? 1 : 0, keputusan === 'kalah' ? 1 : 0, MATA_MENANG, pilihan, lawan, keputusan],
  )

  // Baca rekod sebenar. Kalau permintaan ini ulangan, pemain dapat keputusan asal.
  const [r] = await query(
    `SELECT r.*, m.skor_pemain, m.skor_lawan, m.pusingan, m.status
     FROM rounds r JOIN matches m ON m.id = r.match_id
     WHERE r.match_id = $1 AND r.no = $2::int`,
    [id, no],
  )
  if (!r) {
    res.status(409).json({ ralat: 'Perlawanan ini sudah tamat. Mulakan perlawanan baru.' })
    return
  }

  const balasan: PusinganBalasan = {
    no,
    pilihanPemain: r.pilihan_pemain as Pilihan,
    pilihanLawan: r.pilihan_lawan as Pilihan,
    keputusan: r.keputusan as Keputusan,
    skorPemain: Number(r.skor_pemain),
    skorLawan: Number(r.skor_lawan),
    pusinganSeterusnya: Number(r.pusingan),
    status: r.status as StatusLawan,
  }
  res.json(balasan)
})

app.get('/api/leaderboard', async (_req, res) => {
  const baris = await query(
    `SELECT p.nama,
            count(*) FILTER (WHERE m.status = 'menang') AS menang,
            count(*) AS main
     FROM matches m JOIN players p ON p.id = m.player_id
     WHERE m.status <> 'aktif'
     GROUP BY p.id, p.nama
     HAVING count(*) FILTER (WHERE m.status = 'menang') > 0
     ORDER BY menang DESC, main ASC, max(m.tamat) ASC
     LIMIT 10`,
  )
  const juara: Juara[] = baris.map((b) => ({
    nama: b.nama as string,
    menang: Number(b.menang),
    main: Number(b.main),
  }))
  res.json(juara)
})

app.use('/api', voucher)

app.use('/api', (_req, res) => {
  res.status(404).json({ ralat: 'Laluan tidak dijumpai.' })
})

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.status && err.status < 500) {
    res.status(err.status).json({ ralat: 'Permintaan tidak sah.' })
    return
  }
  console.error(err)
  res.status(500).json({ ralat: 'Server ada masalah. Cuba lagi sebentar.' })
})

export default app
