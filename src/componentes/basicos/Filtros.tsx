import './Filtros.css';

interface Props<T extends string> {
  opcoes: Record<T, string>;
  escolhido: T;
  aoEscolher: (opcao: T) => void;
}

/** Botões arredondados para escolher uma opção: filtros de lista e abas. */
export function Filtros<T extends string>({ opcoes, escolhido, aoEscolher }: Props<T>) {
  return (
    <div className="filtros">
      {(Object.entries(opcoes) as [T, string][]).map(([opcao, nome]) => (
        <button key={opcao} type="button" aria-pressed={opcao === escolhido} onClick={() => aoEscolher(opcao)}>
          {nome}
        </button>
      ))}
    </div>
  );
}

export function Busca({ valor, aoMudar, rotulo }: { valor: string; aoMudar: (valor: string) => void; rotulo: string }) {
  return (
    <input
      className="entrada cresce"
      type="search"
      placeholder={`${rotulo}…`}
      aria-label={rotulo}
      value={valor}
      onChange={(e) => aoMudar(e.target.value)}
    />
  );
}
