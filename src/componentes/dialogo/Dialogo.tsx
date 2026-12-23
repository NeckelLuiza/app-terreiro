import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import './Dialogo.css';

/** Janela por cima da tela. Só uma por vez; abra com as funções de `dialogos.tsx`. */
interface Janela {
  conteudo: ReactNode;
  larga?: boolean;
}

let janela: Janela | null = null;
let numero = 0;
const ouvintes = new Set<() => void>();

function trocar(nova: Janela | null) {
  janela = nova;
  numero++;
  ouvintes.forEach((avisarTela) => avisarTela());
}
export const abrirDialogo = (conteudo: ReactNode, larga = false) => trocar({ conteudo, larga });
export const fecharDialogo = () => trocar(null);

export function Dialogo() {
  const atual = useSyncExternalStore((ouvinte) => {
    ouvintes.add(ouvinte);
    return () => ouvintes.delete(ouvinte);
  }, () => janela);
  const caixa = useRef<HTMLDivElement>(null);
  const aberto = !!atual;

  useEffect(() => {
    if (!aberto) return;
    const focoAnterior = document.activeElement as HTMLElement | null;
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && fecharDialogo();
    document.addEventListener('keydown', aoTeclar);
    if (!caixa.current?.contains(focoAnterior)) caixa.current?.focus();
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      focoAnterior?.focus?.();
    };
  }, [aberto]);

  if (!atual) return null;
  return (
    <div className="dialogo-fundo" onMouseDown={(e) => e.target === e.currentTarget && fecharDialogo()}>
      <div
        key={numero}
        ref={caixa}
        className={`dialogo ${atual.larga ? 'dialogo-largo' : ''}`}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
      >
        {atual.conteudo}
      </div>
    </div>
  );
}
