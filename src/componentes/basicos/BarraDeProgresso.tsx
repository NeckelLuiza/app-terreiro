import './BarraDeProgresso.css';

export function BarraDeProgresso({ feito, total, cor = 'var(--mata)' }: { feito: number; total: number; cor?: string }) {
  const largura = total ? Math.min(100, (feito / total) * 100) : 0;
  return (
    <div className="barra-de-progresso">
      <i style={{ width: `${largura}%`, background: cor }} />
    </div>
  );
}
