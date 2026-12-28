import { useEffect, useState } from 'react'
import { hariTerakhir, sudahLuput, tarikhMasa, VOUCHER, type Voucher } from '../../shared/voucher.js'
import { ambilVoucher, tebusVoucher, type Hadiah } from '../api.js'

interface Props {
  hadiah: Hadiah
  simpan: (v: Voucher) => void
  kembali: () => void
}

export function SkrinVoucher({ hadiah, simpan, kembali }: Props) {
  const { voucher } = hadiah
  const matchId = voucher?.matchId ?? hadiah.matchId
  const [ralat, setRalat] = useState('')
  const [cubaan, setCubaan] = useState(0)

  // Kali pertama: ambil voucher. Kali seterusnya: semak status terkini dari server.
  useEffect(() => {
    if (!matchId) return
    let hidup = true
    ambilVoucher(matchId).then(
      (v) => { if (hidup) simpan(v) },
      (e: Error) => { if (hidup) setRalat(e.message) },
    )
    return () => { hidup = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId, cubaan])

  return (
    <main className="skrin-voucher">
      {voucher ? (
        <Tiket v={voucher} simpan={simpan} />
      ) : (
        <div className="kad" role="status">
          <h1>Tahniah, anda menang!</h1>
          <p>{ralat || 'Menyediakan voucher anda…'}</p>
          {ralat && (
            <button className="butang" onClick={() => { setRalat(''); setCubaan(cubaan + 1) }}>Cuba lagi</button>
          )}
        </div>
      )}
      <button className="butang butang-dua" onClick={kembali}>Kembali ke game</button>
    </main>
  )
}

function Tiket({ v, simpan }: { v: Voucher; simpan: (v: Voucher) => void }) {
  const [sahkan, setSahkan] = useState(false)
  const [sibuk, setSibuk] = useState(false)
  const [ralat, setRalat] = useState('')
  const luput = sudahLuput(v)
  const boleh = !v.ditebus && !luput

  async function guna() {
    setSibuk(true)
    setRalat('')
    try {
      simpan(await tebusVoucher(v.matchId))
    } catch (e) {
      setRalat((e as Error).message)
      await ambilVoucher(v.matchId).then(simpan, () => {})
    } finally {
      setSibuk(false)
      setSahkan(false)
    }
  }

  return (
    <>
      <article className={boleh ? 'tiket' : 'tiket tiket-guna'}>
        <div className="tiket-atas">
          <h1>Voucher {VOUCHER.kedai}</h1>
          <p className="tiket-nilai">OFF {v.tawaran}</p>
          <p>Potongan harga untuk {v.nama}</p>
        </div>
        <div className="tiket-bawah" aria-live="polite">
          {v.ditebus ? (
            <p className="cop">Sudah digunakan pada {tarikhMasa(v.ditebus)}</p>
          ) : luput ? (
            <p className="cop">Voucher ini sudah luput</p>
          ) : sahkan ? (
            <>
              <p className="tiket-luput">Hanya staf kedai patut tekan butang ini. Selepas ditekan, voucher tak boleh digunakan lagi.</p>
              <button className="butang butang-voucher" onClick={guna} disabled={sibuk}>
                {sibuk ? 'Sekejap…' : 'Ya, gunakan sekarang'}
              </button>
              <button className="butang butang-dua" onClick={() => setSahkan(false)} disabled={sibuk}>Belum lagi</button>
            </>
          ) : (
            <>
              <p className="tiket-luput">Sah sehingga {hariTerakhir(v.luput)}</p>
              <p>Boleh digunakan sekali sahaja.</p>
              <button className="butang" onClick={() => setSahkan(true)}>Gunakan voucher</button>
            </>
          )}
          {ralat && <p className="bantuan ralat" role="alert">{ralat}</p>}
        </div>
      </article>
      {boleh && <p className="nota">Buka skrin ini di kedai dan tunjuk kepada staf sebelum bayar. Screenshot tidak diterima.</p>}
    </>
  )
}
