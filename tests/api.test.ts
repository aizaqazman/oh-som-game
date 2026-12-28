import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import app from '../server/app.js'
import { pasangDb, type Baris } from '../server/db.js'
import { kiraKeputusan, type Juara, type MulaBalasan, type PusinganBalasan } from '../shared/permainan.js'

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

const hantar = async (laluan: string, badan: unknown) => {
  const r = await fetch(asas + laluan, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: typeof badan === 'string' ? badan : JSON.stringify(badan),
  })
  return { status: r.status, data: await r.json() }
}

test('peraturan batu gunting kertas', () => {
  assert.equal(kiraKeputusan('batu', 'gunting'), 'menang')
  assert.equal(kiraKeputusan('gunting', 'kertas'), 'menang')
  assert.equal(kiraKeputusan('kertas', 'batu'), 'menang')
  assert.equal(kiraKeputusan('gunting', 'batu'), 'kalah')
  assert.equal(kiraKeputusan('kertas', 'gunting'), 'kalah')
  assert.equal(kiraKeputusan('batu', 'kertas'), 'kalah')
  assert.equal(kiraKeputusan('batu', 'batu'), 'seri')
})

test('perlawanan penuh, papan juara dan tutup selepas tamat', async () => {
  let playerId: string | undefined
  let menang = 0
  for (let i = 0; i < 12; i++) {
    const m = (await hantar('/matches', { nama: '  Aina  ', playerId })).data as MulaBalasan
    assert.equal(m.nama, 'Aina')
    if (playerId) assert.equal(m.playerId, playerId)
    playerId = m.playerId
    let no = 1, p = 0, l = 0, r: PusinganBalasan
    do {
      r = (await hantar(`/matches/${m.matchId}/rounds`, { pilihan: 'batu', no })).data
      if (r.keputusan === 'menang') p++
      if (r.keputusan === 'kalah') l++
      assert.equal(r.keputusan, kiraKeputusan('batu', r.pilihanLawan))
      assert.deepEqual([r.skorPemain, r.skorLawan], [p, l])
      no = r.pusinganSeterusnya
    } while (r.status === 'aktif')
    assert.equal(Math.max(p, l), 3)
    if (r.status === 'menang') menang++
    assert.equal((await hantar(`/matches/${m.matchId}/rounds`, { pilihan: 'batu', no })).status, 409)
  }
  const juara = (await (await fetch(`${asas}/leaderboard`)).json()) as Juara[]
  assert.deepEqual(juara, menang ? [{ nama: 'Aina', menang, main: 12 }] : [])
})

test('klik berganda dikira sekali sahaja', async () => {
  const m = (await hantar('/matches', { nama: 'Danial' })).data as MulaBalasan
  const semua = await Promise.all(
    ['batu', 'kertas', 'gunting', 'batu', 'kertas'].map((pilihan) => hantar(`/matches/${m.matchId}/rounds`, { pilihan, no: 1 })),
  )
  for (const s of semua) assert.deepEqual(s.data, semua[0].data)
  assert.equal(semua[0].data.pusinganSeterusnya, 2)
})

test('input tidak sah ditolak', async () => {
  assert.equal((await hantar('/matches', { nama: 'A' })).status, 400)
  assert.equal((await hantar('/matches', { nama: 'x'.repeat(21) })).status, 400)
  assert.equal((await hantar('/matches', '{rosak')).status, 400)
  assert.equal((await hantar('/matches/abc/rounds', { pilihan: 'batu', no: 1 })).status, 400)
  const m = (await hantar('/matches', { nama: 'Mei Ling' })).data as MulaBalasan
  assert.equal((await hantar(`/matches/${m.matchId}/rounds`, { pilihan: 'api', no: 1 })).status, 400)
  assert.equal((await hantar(`/matches/${m.matchId}/rounds`, { pilihan: 'batu', no: 5 })).status, 409)
})
