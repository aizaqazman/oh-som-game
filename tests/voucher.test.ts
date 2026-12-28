import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import app from '../server/app.js'
import { pasangDb, type Baris } from '../server/db.js'
import { hariTerakhir, VOUCHER } from '../shared/voucher.js'

// Ujian mesti lulus juga selepas promosi sebenar tamat.
assert.equal(VOUCHER.sahSehingga, '2027-01-01')
VOUCHER.sahSehingga = '2099-01-01'
const hariUjian = '1 Januari 2099'
const db = new PGlite()
let asas = ''
let server: ReturnType<typeof app.listen>

before(async () => {
  await db.exec(readFileSync('db/schema.sql', 'utf8'))
  pasangDb(async (sql, params) => (await db.query<Baris>(sql, params)).rows)
  await new Promise<void>((ok) => { server = app.listen(0, () => ok()) })
  asas = `http://localhost:${(server.address() as AddressInfo).port}/api`
})
after(async () => { server.close(); await db.close() })

const hantar = async (laluan: string, badan: unknown = {}) => {
  const r = await fetch(asas + laluan, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(badan),
  })
  return { status: r.status, data: await r.json() }
}

async function mainHingga(hasil: 'menang' | 'kalah', playerId?: string) {
  for (;;) {
    const m = (await hantar('/matches', { nama: 'Aina', playerId })).data
    let no = 1, status = 'aktif'
    while (status === 'aktif') {
      const r = (await hantar(`/matches/${m.matchId}/rounds`, { pilihan: 'batu', no })).data
      no = r.pusinganSeterusnya
      status = r.status
    }
    if (status === hasil) return m as { matchId: string; playerId: string }
  }
}

test('hanya pemenang dapat voucher, satu untuk setiap pemain', async () => {
  const kalah = await mainHingga('kalah')
  assert.equal((await hantar(`/matches/${kalah.matchId}/voucher`)).status, 403)
  const aktif = (await hantar('/matches', { nama: 'Aina' })).data
  assert.equal((await hantar(`/matches/${aktif.matchId}/voucher`)).status, 403)
  assert.equal((await hantar('/matches/abc/voucher')).status, 400)

  const m = await mainHingga('menang')
  const serentak = await Promise.all([1, 2, 3].map(() => hantar(`/matches/${m.matchId}/voucher`)))
  for (const s of serentak) assert.deepEqual(s.data, serentak[0].data)
  const v = serentak[0].data
  assert.equal(v.nama, 'Aina')
  assert.equal(v.tawaran, 'OFF RM10 / EXTRA RM5')
  assert.equal(hariTerakhir(v.luput), hariUjian)

  const lagi = await mainHingga('menang', m.playerId)
  assert.deepEqual((await hantar(`/matches/${lagi.matchId}/voucher`)).data, v)
})

test('voucher ditebus sekali sahaja, dan tidak selepas luput', async () => {
  const m = await mainHingga('menang')
  assert.equal((await hantar(`/matches/${m.matchId}/voucher/tebus`)).status, 409)
  await hantar(`/matches/${m.matchId}/voucher`)
  const tebus = await Promise.all([1, 2].map(() => hantar(`/matches/${m.matchId}/voucher/tebus`)))
  assert.deepEqual(tebus.map((t) => t.status).sort(), [200, 409])
  assert.ok((await hantar(`/matches/${m.matchId}/voucher`)).data.ditebus)

  const n = await mainHingga('menang')
  await hantar(`/matches/${n.matchId}/voucher`)
  await db.query('UPDATE player_vouchers SET luput = now() WHERE match_id = $1', [n.matchId])
  assert.equal((await hantar(`/matches/${n.matchId}/voucher/tebus`)).status, 409)
})

test('tiada voucher baru selepas promosi tamat, voucher lama kekal boleh dilihat', async () => {
  const a = await mainHingga('menang')
  await hantar(`/matches/${a.matchId}/voucher`)
  const b = await mainHingga('menang')
  VOUCHER.sahSehingga = '2020-01-01'
  assert.equal((await hantar(`/matches/${b.matchId}/voucher`)).status, 403)
  assert.equal((await hantar(`/matches/${a.matchId}/voucher`)).status, 200)
  VOUCHER.sahSehingga = '2099-01-01'
})
