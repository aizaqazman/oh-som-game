import { useEffect, useRef, useState } from 'react'
import type { Pilihan } from '../../shared/permainan.js'

/**
 * Tangan 3D yang dirender awal: setiap fail ialah jalur 9 bingkai.
 * 0 = batu, 1-4 = jari membuka ke gunting, 5-8 = jari membuka ke kertas.
 */
const URL_TANGAN = { pemain: '/tangan-pemain.webp', lawan: '/tangan-lawan.webp' } as const
const LALUAN: Record<Pilihan, number[]> = {
  batu: [0],
  gunting: [0, 1, 2, 3, 4],
  kertas: [0, 5, 6, 7, 8],
}
const AKHIR: Record<Pilihan, number> = { batu: 0, gunting: 4, kertas: 8 }
const LAJU = 42 // ms setiap bingkai

export function muatTangan() {
  for (const url of Object.values(URL_TANGAN)) new Image().src = url
}

const gaya = (siapa: keyof typeof URL_TANGAN, bingkai: number) => ({
  backgroundImage: `url(${URL_TANGAN[siapa]})`,
  backgroundPosition: `${(bingkai / 8) * 100}% 0`,
})

export function Tangan3D({ siapa, pilihan }: { siapa: keyof typeof URL_TANGAN; pilihan: Pilihan }) {
  const [bingkai, setBingkai] = useState(0)
  const kini = useRef(0)

  useEffect(() => {
    const mula = kini.current
    let langkah = LALUAN[pilihan]
    if (pilihan === 'batu') langkah = mula === 0 ? [0] : [...LALUAN[mula <= 4 ? 'gunting' : 'kertas']].filter((b) => b <= mula).reverse()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) langkah = [AKHIR[pilihan]]
    let i = 0
    const maju = () => {
      kini.current = langkah[i]
      setBingkai(langkah[i])
      if (++i >= langkah.length) clearInterval(t)
    }
    const t = setInterval(maju, LAJU)
    maju()
    return () => clearInterval(t)
  }, [pilihan])

  return <div className="tangan3d" style={gaya(siapa, bingkai)} aria-hidden="true" />
}

export const IkonTangan = ({ pilihan }: { pilihan: Pilihan }) => (
  <span className="ikon-tangan" aria-hidden="true"><span style={gaya('pemain', AKHIR[pilihan])} /></span>
)
