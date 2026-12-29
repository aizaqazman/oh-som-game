import { useEffect, useState, type FormEvent } from 'react'
import { MATA_MENANG, type Juara } from '../../shared/permainan.js'
import { promoTamat, VOUCHER } from '../../shared/voucher.js'
import { bacaPemain, papanJuara } from '../api.js'
import { DIALOG } from '../dialog.js'
import { Dialog } from './Dialog.js'
import { muatTangan } from './Tangan3D.js'
import { WajahPencabar } from './WajahPencabar.js'

interface Props {
  mula: (nama: string) => Promise<void>
  hadiah: 'tiada' | 'tuntut' | 'ada'
  bukaVoucher: () => void
}

export function Laman({ mula, hadiah, bukaVoucher }: Props) {
  const [nama, setNama] = useState(() => bacaPemain().nama)
  const [sibuk, setSibuk] = useState(false)
  const [ralat, setRalat] = useState('')
  const [juara, setJuara] = useState<Juara[] | null>(null)
  const [ralatJuara, setRalatJuara] = useState('')
  const [babak, setBabak] = useState(0)
  const [bercakap, setBercakap] = useState(true)
  const tamat = promoTamat()
  const babakan = tamat ? DIALOG.mula.slice(1) : DIALOG.mula

  useEffect(() => {
    muatTangan()
    papanJuara().then(setJuara, (e: Error) => setRalatJuara(e.message))
  }, [])

  async function hantar(e: FormEvent) {
    e.preventDefault()
    if (sibuk) return
    if ([...nama.trim()].length < 2) {
      setRalat('Tulis nama anda dulu, sekurang-kurangnya 2 huruf.')
      return
    }
    setSibuk(true)
    setRalat('')
    try {
      await mula(nama)
    } catch (err) {
      setRalat((err as Error).message)
      setSibuk(false)
    }
  }

  return (
    <main className="laman">
      <section className="poster">
        <Dialog
          babak={babakan}
          no={babak}
          seterusnya={() => setBabak((b) => Math.min(b + 1, babakan.length - 1))}
          bercakap={setBercakap}
        />
        <WajahPencabar aksi={babakan[babak].aksi} bercakap={bercakap} />
        <h1>Oh Som!</h1>
      </section>

      <section className="daftar">
        <p className="cabaran">
          {tamat ? 'Promosi voucher sudah tamat, tapi anda masih boleh lawan OSOM!' : `Saya nak bagi Voucher ${VOUCHER.kedai}! Tapi lawan OSOM dulu!`}{' '}
          Siapa dapat {MATA_MENANG} mata dulu, dia menang.
        </p>
        {(hadiah === 'ada' || (hadiah === 'tuntut' && !tamat)) && (
          <button className="butang butang-voucher" onClick={bukaVoucher}>
            {hadiah === 'ada' ? 'Lihat voucher anda' : 'Anda sudah menang. Claim voucher'}
          </button>
        )}
        <form onSubmit={hantar} noValidate>
          <label htmlFor="nama">Nama anda</label>
          <div className="baris-nama">
            <input
              id="nama"
              value={nama}
              maxLength={20}
              autoComplete="nickname"
              aria-describedby="bantuan"
              aria-invalid={!!ralat}
              onChange={(e) => setNama(e.target.value)}
            />
            <button className="butang" disabled={sibuk}>{sibuk ? 'Sekejap…' : 'Mula sekarang'}</button>
          </div>
          <p id="bantuan" className={ralat ? 'bantuan ralat' : 'bantuan'} role={ralat ? 'alert' : undefined}>
            {ralat || 'Nama ini akan dipaparkan di papan juara.'}
          </p>
        </form>
      </section>

      <section className="juara">
        <h2>Papan juara</h2>
        {ralatJuara ? (
          <p>{ralatJuara}</p>
        ) : !juara ? (
          <p>Memuatkan…</p>
        ) : juara.length === 0 ? (
          <p>Belum ada juara. Menang satu perlawanan dan nama anda jadi yang pertama.</p>
        ) : (
          <ol>
            {juara.map((j, i) => (
              <li key={i}>
                <span className="juara-no">{i + 1}</span>
                <span className="juara-nama">{j.nama}</span>
                <span className="juara-skor"><b>{j.menang}</b> menang / {j.main} lawan</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  )
}
