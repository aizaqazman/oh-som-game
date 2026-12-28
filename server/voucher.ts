import { Router } from 'express'
import { promoTamat, saatLuput, VOUCHER, type Voucher } from '../shared/voucher.js'
import { query, type Baris } from './db.js'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const iso = (x: unknown) => new Date(x as string | Date).toISOString()

const keVoucher = (b: Baris): Voucher => ({
  matchId: b.match_id as string,
  nama: b.nama as string,
  tawaran: b.tawaran as string,
  luput: iso(b.luput),
  ditebus: b.ditebus ? iso(b.ditebus) : null,
})

export const voucher = Router()

voucher.param('id', (_req, res, next, id: string) => {
  if (UUID.test(id)) next()
  else res.status(400).json({ ralat: 'Perlawanan tidak sah.' })
})

/** Pemenang ambil voucher. Satu pemain satu voucher: kalau sudah ada, voucher asal dipulangkan. */
voucher.post('/matches/:id/voucher', async (req, res) => {
  // Kemenangan disahkan dari rekod server, bukan dari browser.
  if (!promoTamat()) await query(
    `INSERT INTO player_vouchers (match_id, player_id, nama, tawaran, luput)
     SELECT m.id, p.id, p.nama, $2, $3::timestamptz
     FROM matches m JOIN players p ON p.id = m.player_id
     WHERE m.id = $1 AND m.status = 'menang'
     ON CONFLICT DO NOTHING`,
    [req.params.id, VOUCHER.tawaran, saatLuput().toISOString()],
  )
  const [v] = await query(
    `SELECT v.* FROM player_vouchers v JOIN matches m ON m.player_id = v.player_id
     WHERE m.id = $1 AND m.status = 'menang'`,
    [req.params.id],
  )
  if (!v) {
    res.status(403).json({ ralat: promoTamat() ? 'Promosi voucher ini sudah tamat.' : 'Voucher hanya untuk perlawanan yang anda menang.' })
    return
  }
  res.json(keVoucher(v))
})

/** Staf tekan pada telefon customer. Syarat dalam UPDATE memastikan voucher hanya boleh ditebus sekali. */
voucher.post('/matches/:id/voucher/tebus', async (req, res) => {
  const [v] = await query(
    'UPDATE player_vouchers SET ditebus = now() WHERE match_id = $1 AND ditebus IS NULL AND luput > now() RETURNING *',
    [req.params.id],
  )
  if (!v) {
    res.status(409).json({ ralat: 'Voucher ini sudah digunakan atau sudah luput.' })
    return
  }
  res.json(keVoucher(v))
})
