import { useEffect, useState } from 'react'
import type { Babak } from '../dialog.js'

const LAJU = 38 // ms setiap huruf
const REHAT = 1800 // ms sebelum dialog seterusnya

interface Props {
  babak: Babak[]
  no: number
  seterusnya?: () => void
  bercakap: (ya: boolean) => void
}

/** Belon dialog yang ditaip huruf demi huruf. Tekan belon untuk langkau. */
export function Dialog({ babak, no, seterusnya, bercakap }: Props) {
  const { ayat } = babak[no]
  const [n, setN] = useState(0)
  const siap = n >= ayat.length
  const adaLagi = no < babak.length - 1

  useEffect(() => {
    setN(matchMedia('(prefers-reduced-motion: reduce)').matches ? ayat.length : 0)
    const t = setInterval(() => setN((x) => Math.min(x + 1, ayat.length)), LAJU)
    return () => clearInterval(t)
  }, [ayat])

  useEffect(() => {
    bercakap(!siap)
    if (!siap || !adaLagi || !seterusnya) return
    const t = setTimeout(seterusnya, REHAT)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siap, no])

  return (
    <div className="belon" onClick={() => (siap ? adaLagi && seterusnya?.() : setN(ayat.length))}>
      <p className="sr" role="status">{ayat}</p>
      {/* Semua ayat ditindih supaya saiz belon tetap dan halaman tak melompat. */}
      {babak.map((b, i) => (
        <p key={i} aria-hidden="true" className={i === no ? '' : 'sorok'}>
          {i === no ? <>{ayat.slice(0, n)}<span className="sorok">{ayat.slice(n)}</span></> : b.ayat}
        </p>
      ))}
    </div>
  )
}
