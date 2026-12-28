import { useState } from 'react'
import { pencabar, type Aksi } from '../pencabar.config.js'

const ialahVideo = (f: string) => /\.(mp4|webm)$/i.test(f)
const senaraiAksi = pencabar.media ? (Object.keys(pencabar.media) as Aksi[]) : []

export function WajahPencabar({ aksi, bercakap = false }: { aksi: Aksi; bercakap?: boolean }) {
  const [rosak, setRosak] = useState<string[]>([])
  const { media, nama } = pencabar
  const gerak = `gerak-${aksi}${bercakap ? ' bercakap' : ''}`
  if (!media) return <div className={`wajah ${gerak}`}><Rimau aksi={aksi} bercakap={bercakap} /></div>

  // Klip gagal: guna klip tenang. Itu pun gagal: papar nama, bukan wajah orang lain.
  const papar: Aksi | null = media[aksi] && !rosak.includes(aksi) ? aksi : !rosak.includes('tenang') ? 'tenang' : null
  const gagal = (a: Aksi) => setRosak((r) => (r.includes(a) ? r : [...r, a]))

  // Semua klip dimuat awal supaya aksi bertukar serta-merta semasa "som!".
  return (
    <div className={`wajah wajah-media ${gerak}`}>
      {!papar && <span className="wajah-tiada">{nama}</span>}
      {senaraiAksi.map((a) => {
        const kelas = a === papar ? 'papar' : ''
        const fail = media[a]!
        return ialahVideo(fail) ? (
          <video
            key={a}
            className={kelas}
            src={fail}
            muted
            playsInline
            preload="auto"
            loop={a === 'tenang'}
            aria-hidden="true"
            onError={() => gagal(a)}
            ref={(v) => {
              if (!v) return
              if (a !== papar) v.pause()
              else if (v.dataset.papar !== '1') {
                v.currentTime = 0
                void v.play().catch(() => {})
              }
              v.dataset.papar = a === papar ? '1' : ''
            }}
          />
        ) : (
          <img key={a} className={kelas} src={fail} alt="" onError={() => gagal(a)} />
        )
      })}
    </div>
  )
}

function Rimau({ aksi, bercakap }: { aksi: Aksi; bercakap: boolean }) {
  const kalah = aksi === 'kalah'
  const menang = aksi === 'menang'
  const garis = { stroke: 'var(--dakwat)', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true">
      <path d="M20 250c4-46 42-62 100-62s96 16 100 62z" fill="var(--emas)" {...garis} />
      <circle cx={55} cy={62} r={27} fill="#FF9A2E" {...garis} />
      <circle cx={185} cy={62} r={27} fill="#FF9A2E" {...garis} />
      <path d="M120 34c58 0 88 36 88 82s-36 86-88 86-88-40-88-86 30-82 88-82z" fill="#FF9A2E" {...garis} />
      <path d="M36 128l24 5M34 150l26-3M204 128l-24 5M206 150l-26-3" fill="none" {...garis} />
      <path d="M36 88c26-16 54-22 84-22s58 6 84 22l-3-24c-24-14-50-20-81-20s-57 6-81 20z" fill="#fff" {...garis} />
      <path d="M120 46l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#d8432f" />
      {kalah ? (
        <path d="M72 104l20 18M92 104l-20 18M148 104l20 18M168 104l-20 18" fill="none" {...garis} />
      ) : menang ? (
        <path d="M68 118q14-20 28 0M144 118q14-20 28 0" fill="none" {...garis} />
      ) : (
        <>
          <path d="M66 100l32 9M174 100l-32 9" fill="none" {...garis} />
          <circle cx={84} cy={120} r={8} fill="var(--dakwat)" />
          <circle cx={156} cy={120} r={8} fill="var(--dakwat)" />
        </>
      )}
      <ellipse cx={120} cy={160} rx={42} ry={30} fill="#fff" {...garis} />
      <path d="M108 138h24l-12 13z" fill="var(--dakwat)" {...garis} />
      {bercakap || aksi === 'semangat' ? (
        <path className="mulut" d="M100 163h40q-2 23-20 23t-20-23z" fill="#d8432f" {...garis} />
      ) : kalah ? (
        <path d="M102 176q18-14 36 0" fill="none" {...garis} />
      ) : menang ? (
        <path d="M98 162h44q-4 24-22 24t-22-24z" fill="#d8432f" {...garis} />
      ) : (
        <path d="M102 168q18 10 36-2" fill="none" {...garis} />
      )}
    </svg>
  )
}
