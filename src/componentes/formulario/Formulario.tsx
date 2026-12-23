import { useState, type FormEvent, type ReactNode } from 'react';
import { Botao } from '../basicos/Botao';

/** Descrição de um campo. As telas montam formulários só listando os campos. */
export interface Campo<T> {
  nome: keyof T & string;
  rotulo: string;
  tipo?: 'text' | 'tel' | 'date' | 'time' | 'month' | 'number' | 'texto-longo' | 'escolha';
  /** Só para `escolha`: textos simples, ou pares valor/nome. */
  opcoes?: (string | { valor: string; nome: string })[];
  obrigatorio?: boolean;
  larguraToda?: boolean;
  exemplo?: string;
  minimo?: number;
  maximo?: number;
}

export interface PropsDoFormulario<T> {
  campos: Campo<T>[];
  valores?: Partial<T>;
  /** Devolva `null` ou `false` se não conseguiu salvar. */
  aoSalvar: (valores: T) => Promise<unknown> | unknown;
  textoDoBotao?: string;
  /** Botões à esquerda do "Salvar". */
  outrosBotoes?: ReactNode;
  focarNoPrimeiro?: boolean;
}

function lerCampos<T>(formulario: HTMLFormElement, campos: Campo<T>[]): T {
  const enviado = new FormData(formulario);
  const valores = campos.map(({ nome, tipo }) => {
    const texto = String(enviado.get(nome) ?? '').trim();
    return [nome, tipo === 'number' && texto !== '' ? Number(texto) : texto];
  });
  return Object.fromEntries(valores) as T;
}

export function Formulario<T>({ campos, valores = {}, aoSalvar, textoDoBotao = 'Salvar', outrosBotoes, focarNoPrimeiro }: PropsDoFormulario<T>) {
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    await aoSalvar(lerCampos(evento.currentTarget, campos));
    setSalvando(false);
  }

  return (
    <form onSubmit={enviar}>
      <div className="campos">
        {campos.map((campo, i) => (
          <label key={campo.nome} className={campo.larguraToda ? 'campo-largo' : undefined}>
            {campo.rotulo}
            <Entrada campo={campo} valor={String(valores[campo.nome] ?? '')} focar={focarNoPrimeiro && i === 0} />
          </label>
        ))}
      </div>
      <div className="linha linha-fim formulario-botoes">
        {outrosBotoes}
        <Botao type="submit" disabled={salvando}>{textoDoBotao}</Botao>
      </div>
    </form>
  );
}

function Entrada<T>({ campo, valor, focar }: { campo: Campo<T>; valor: string; focar?: boolean }) {
  const { nome, tipo = 'text', opcoes = [], obrigatorio, exemplo, minimo, maximo } = campo;
  const comuns = { name: nome, defaultValue: valor, required: obrigatorio, autoFocus: focar };
  if (tipo === 'texto-longo') return <textarea {...comuns} placeholder={exemplo} />;
  if (tipo === 'escolha') {
    return (
      <select {...comuns}>
        {opcoes.map((opcao) => {
          const par = typeof opcao === 'string' ? { valor: opcao, nome: opcao } : opcao;
          return <option key={par.valor} value={par.valor}>{par.nome}</option>;
        })}
      </select>
    );
  }
  const numero = tipo === 'number' && { step: 'any', inputMode: 'decimal' as const, min: minimo, max: maximo };
  return <input {...comuns} type={tipo} placeholder={exemplo} {...numero} />;
}
