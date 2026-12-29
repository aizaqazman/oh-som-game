import { useEffect, useRef, useState } from 'react'
import { MATA_MENANG, PILIHAN, type MulaBalasan, type Pilihan, type PusinganBalasan } from '../../shared/permainan.js'
import { promoTamat } from '../../shared/voucher.js'
import { mainPusingan } from '../api.js'
import { pencabar, type Aksi } from '../pencabar.config.js'
import { DIALOG } from '../dialog.js'
import { Dialog } from './Dialog.js'
import { IkonTangan, Tangan3D } from './Tangan3D.js'
import { WajahPencabar } from './WajahPencabar.js'

const NAMA: Record<Pilihan, string> = { batu: 'Batu', gunting: 'Gunting', kertas: 'Kertas' }
const SEBAB: Record<Pilihan, string> = {
  batu: 'Batu hancurkan gunting.',
  gunting: 'Gunting potong kertas.',
  kertas: 'Kertas balut batu.',
}
const KIRAAN = ['Oh…', 'Oh… oh…', 'Som!']
const REHAT = 380
const tunggu = (ms: number) => new Promise((ok) => setTimeout(ok, ms))

type Fasa = 'pilih' | 'kira' | 'tunjuk'

interface Props {
  perlawanan: MulaBalasan
  mainSemula: () => Promise<void>
  keluar: () => void
  menang: (matchId: string) => void
  adaVoucher: boolean
  bukaVoucher: () => void
}

export function Gelanggang({ perlawanan, mainSemula, keluar, menang, adaVoucher, bukaVoucher }: Props) {
  const [fasa, setFasa] = useState<Fasa>('pilih')
  const [kiraan, setKiraan] = useState(0)
  const [hasil, setHasil] = useState<PusinganBalasan | null>(null)
  const [ralat, setRalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [dialog, setDialog] = useState(false)
  const [bercakap, setBercakap] = useState(false)
  const kunci = useRef(false)
  const hidup = useRef(true)

  useEffect(() => {
    hidup.current = true
    return () => { hidup.current = false }
  }, [])

  const tamat = fasa === 'tunjuk' && hasil !== null && hasil.status !== 'aktif'

  // Beri masa pemain nampak tangan terakhir sebelum pencabar bercakap.
  useEffect(() => {
    if (!tamat) return
    const t = setTimeout(() => setDialog(true), 1300)
    return () => clearTimeout(t)
  }, [tamat])
  const bolehTuntut = adaVoucher || !promoTamat()

  async function pilih(p: Pilihan) {
    if (kunci.current || tamat) return
    kunci.current = true
    setRalat('')
    setFasa('kira')
    setKiraan(0)
    const permintaan = mainPusingan(perlawanan.matchId, hasil?.pusinganSeterusnya ?? 1, p)
    permintaan.catch(() => {})
    try {
      for (let i = 1; i < KIRAAN.length; i++) {
        await tunggu(REHAT)
        if (hidup.current) setKiraan(i)
      }
      const r = await permintaan
      if (!hidup.current) return
      setHasil(r)
      if (r.status === 'menang') menang(perlawanan.matchId)
      setFasa('tunjuk')
    } catch (e) {
      if (!hidup.current) return
      setRalat((e as Error).message)
      setFasa(hasil ? 'tunjuk' : 'pilih')
    } finally {
      kunci.current = false
    }
  }

  async function semula() {
    setSibuk(true)
    setRalat('')
    try {
      await mainSemula()
    } catch (e) {
      setRalat((e as Error).message)
      setSibuk(false)
    }
  }

  const tunjuk = fasa === 'tunjuk' ? hasil : null
  const tanganPemain = tunjuk?.pilihanPemain ?? 'batu'
  const tanganLawan = tunjuk?.pilihanLawan ?? 'batu'
  const aksi: Aksi = fasa === 'kira' ? 'semangat'
    : !tunjuk ? 'tenang'
    : tunjuk.status === 'menang' ? 'kalah'
    : tunjuk.status === 'kalah' ? 'menang'
    : tunjuk.pilihanLawan

  let ayat = 'Pilih satu untuk mula.'
  if (ralat) ayat = ralat
  else if (fasa === 'kira') ayat = KIRAAN[kiraan]
  else if (tunjuk) {
    const { keputusan, status, skorPemain, skorLawan, pilihanPemain, pilihanLawan } = tunjuk
    if (status === 'menang') ayat = `Anda menang ${skorPemain} lawan ${skorLawan}!`
    else if (status === 'kalah') ayat = `${pencabar.nama} menang ${skorLawan} lawan ${skorPemain}.`
    else if (keputusan === 'seri') ayat = 'Sama! Tiada mata, pilih lagi.'
    else if (keputusan === 'menang') ayat = `${SEBAB[pilihanPemain]} Mata anda!`
    else ayat = `${SEBAB[pilihanLawan]} Mata lawan.`
  }

  const nada = ralat ? 'ralat' : tunjuk ? tunjuk.keputusan : ''

  return (
    <main className={`gelanggang ${fasa} ${tunjuk ? `hasil-${tunjuk.keputusan}` : ''}`}>
      <div className="arena">
        <div className="latar" aria-hidden="true" />
        <div className="pentas">
          <div className="muka"><WajahPencabar aksi={aksi} bercakap={bercakap} /></div>
          <Mata kelas="mata-lawan" nama={pencabar.namaPendek} skor={hasil?.skorLawan ?? 0} />
          {dialog && hasil ? (
            <div className="ruang-dialog">
              <Dialog
                babak={[hasil.status === 'kalah' ? DIALOG.customerKalah : bolehTuntut ? DIALOG.customerMenang : DIALOG.customerMenangTanpaVoucher]}
                no={0}
                bercakap={setBercakap}
              />
            </div>
          ) : (
            <div className="tangan tangan-lawan"><Tangan3D siapa="lawan" pilihan={tanganLawan} /></div>
          )}
          <div className="tangan tangan-pemain"><Tangan3D siapa="pemain" pilihan={tanganPemain} /></div>
          <Mata kelas="mata-pemain" nama="Anda" skor={hasil?.skorPemain ?? 0} />
          <p className={`pil ${nada}`} role="status">{ayat}</p>
        </div>
      </div>

      {tamat ? (
        <div className="kawalan">
          {hasil.status === 'menang' && bolehTuntut && (
            <button className="butang butang-voucher" onClick={bukaVoucher}>
              {adaVoucher ? 'Lihat voucher anda' : 'Claim voucher'}
            </button>
          )}
          <button className={hasil.status === 'menang' ? 'butang butang-dua' : 'butang'} onClick={semula} disabled={sibuk}>{sibuk ? 'Sekejap…' : 'Lawan Balik'}</button>
          <button className="butang butang-dua" onClick={keluar}>Papan juara</button>
        </div>
      ) : (
        <div className="kawalan" role="group" aria-label="Pilihan anda">
          {PILIHAN.map((p) => (
            <button key={p} className="pilihan" onClick={() => pilih(p)} aria-disabled={fasa === 'kira'}>
              <IkonTangan pilihan={p} />
              {NAMA[p]}
            </button>
          ))}
        </div>
      )}
    </main>
  )
}

/** Skor sebagai bola emas: satu bola untuk setiap mata. */
const Mata = ({ kelas, nama, skor }: { kelas: string; nama: string; skor: number }) => (
  <div className={`mata ${kelas}`} role="img" aria-label={`${nama}: ${skor} daripada ${MATA_MENANG} mata`}>
    <span>{nama}</span>
    {Array.from({ length: MATA_MENANG }, (_, i) => <i key={i} className={i < skor ? 'isi' : ''} />)}
  </div>
)
