/** Desenhos do cabeçalho: ondas (Iemanjá), espada (Ogum), cachimbo e terço (Pretos Velhos). */

export function Ondas() {
  return (
    <svg className="enfeite enfeite-ondas" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 30 Q25 14 50 30 T100 30 T150 30 T200 30 T250 30 T300 30 T350 30 T400 30 V60 H0Z" fill="#fff" opacity=".16" />
      <path d="M0 42 Q30 28 60 42 T120 42 T180 42 T240 42 T300 42 T360 42 T420 42 V60 H0Z" fill="#fff" opacity=".2" />
      <path d="M0 52 Q35 44 70 52 T140 52 T210 52 T280 52 T350 52 T420 52" fill="none" stroke="#7fd3a3" strokeWidth="2.5" opacity=".9" />
    </svg>
  );
}

export function Espada({ menor }: { menor?: boolean }) {
  return (
    <svg className={`enfeite enfeite-espada ${menor ? 'enfeite-espada-menor' : ''}`} viewBox="0 0 40 160" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round">
        <path d="M20 4 L26 22 L26 112 L14 112 L14 22 Z" />
        <path d="M20 14 V108" />
        <path d="M4 114 H36 V120 H4 Z" />
        <path d="M16 120 V146 H24 V120" />
        <circle cx="20" cy="152" r="5" />
      </g>
    </svg>
  );
}

const CONTAS = [
  [45, 8], [60, 12], [72, 22], [78, 36], [76, 51], [68, 63], [56, 71], [30, 12], [18, 22], [12, 36], [14, 51], [22, 63],
  [34, 71], [45, 78], [45, 88],
];

export function EnfeitesDeBoasVindas() {
  return (
    <>
      <svg className="enfeite enfeite-cachimbo" viewBox="0 0 120 70" aria-hidden="true">
        <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
          <path d="M10 30 H38 V46 Q38 60 24 60 Q10 60 10 46 Z" />
          <path d="M38 40 L112 30" />
          <path d="M20 24 q-6 -8 2 -14 q8 -6 2 -14" />
          <path d="M30 22 q-5 -7 2 -12" />
        </g>
      </svg>
      <svg className="enfeite enfeite-terco" viewBox="0 0 90 120" aria-hidden="true">
        <g fill="#fff">{CONTAS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />)}</g>
        <path d="M45 94 V118 M37 102 H53" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <Espada menor />
    </>
  );
}
