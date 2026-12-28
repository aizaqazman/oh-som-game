import type { Pilihan } from '../../shared/permainan.js'

const jari = (x: number, y: number, h: number, putar = 0) => (
  <rect x={x} y={y} width={27} height={h} rx={13.5} transform={putar ? `rotate(${putar} ${x + 13.5} ${y + h})` : undefined} />
)
const tapak = <rect x={44} y={118} width={112} height={106} rx={34} />

const BENTUK: Record<Pilihan, { luar: React.ReactNode; dalam: React.ReactNode }> = {
  batu: {
    luar: tapak,
    dalam: (
      <>
        {[42, 71, 100, 129].map((x) => <g key={x}>{jari(x, 100, 66)}</g>)}
        <rect x={46} y={160} width={84} height={31} rx={15.5} transform="rotate(-6 88 175)" />
      </>
    ),
  },
  gunting: {
    luar: <>{tapak}{jari(62, 22, 130, -13)}{jari(94, 22, 130, 13)}</>,
    dalam: (
      <>
        {jari(100, 136, 52)}{jari(129, 136, 52)}
        <rect x={50} y={168} width={82} height={30} rx={15} transform="rotate(-10 91 183)" />
      </>
    ),
  },
  kertas: {
    luar: <>{tapak}{jari(43, 40, 110, -9)}{jari(71, 22, 128, -3)}{jari(101, 24, 126, 3)}{jari(129, 44, 106, 10)}{jari(42, 116, 84, -52)}</>,
    dalam: null,
  },
}

/** Tangan bersarung, menghala ke atas. Pusing dengan CSS untuk pencabar. */
export function Tangan({ pilihan, lengan }: { pilihan: Pilihan; lengan: string }) {
  const { luar, dalam } = BENTUK[pilihan]
  return (
    <svg className="tangan-svg" viewBox="-20 0 220 640" aria-hidden="true">
      <rect x={58} y={240} width={84} height={420} fill={lengan} stroke="var(--dakwat)" strokeWidth={8} />
      <g fill="#fff" stroke="var(--dakwat)" strokeWidth={16} strokeLinejoin="round">{luar}</g>
      <g fill="#fff">{luar}</g>
      <g fill="#fff" stroke="var(--dakwat)" strokeWidth={7}>{dalam}</g>
      <rect x={46} y={212} width={108} height={40} rx={12} fill="#fff" stroke="var(--dakwat)" strokeWidth={8} />
    </svg>
  )
}
