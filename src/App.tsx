import { useState } from 'react'
import type { MulaBalasan } from '../shared/permainan.js'
import { bacaHadiah, mulaPerlawanan, simpanHadiah, type Hadiah } from './api.js'
import { Gelanggang } from './komponen/Gelanggang.js'
import { Laman } from './komponen/Laman.js'
import { SkrinVoucher } from './komponen/SkrinVoucher.js'

export function App() {
  const [perlawanan, setPerlawanan] = useState<MulaBalasan | null>(null)
  const [hadiah, setHadiah] = useState<Hadiah>(bacaHadiah)
  const [lihatVoucher, setLihatVoucher] = useState(false)

  const mula = async (nama: string) => setPerlawanan(await mulaPerlawanan(nama))
  const kemasKini = (h: Hadiah) => {
    simpanHadiah(h)
    setHadiah(h)
  }

  if (lihatVoucher) {
    return (
      <SkrinVoucher
        hadiah={hadiah}
        simpan={(voucher) => kemasKini({ voucher })}
        kembali={() => {
          setLihatVoucher(false)
          setPerlawanan(null)
        }}
      />
    )
  }
  if (!perlawanan) {
    return (
      <Laman
        mula={mula}
        hadiah={hadiah.voucher ? 'ada' : hadiah.matchId ? 'tuntut' : 'tiada'}
        bukaVoucher={() => setLihatVoucher(true)}
      />
    )
  }
  return (
    <Gelanggang
      key={perlawanan.matchId}
      perlawanan={perlawanan}
      mainSemula={() => mula(perlawanan.nama)}
      keluar={() => setPerlawanan(null)}
      menang={(matchId) => { if (!hadiah.voucher) kemasKini({ matchId }) }}
      adaVoucher={!!hadiah.voucher}
      bukaVoucher={() => setLihatVoucher(true)}
    />
  )
}
