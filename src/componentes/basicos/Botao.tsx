import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import './Botao.css';

interface Aparencia {
  /** principal = verde · azul · neutro = contorno · claro = sobre o cabeçalho · perigo = excluir · feito = já marcado */
  tipo?: 'principal' | 'azul' | 'neutro' | 'claro' | 'perigo' | 'perigo-cheio' | 'feito';
  pequeno?: boolean;
  larguraToda?: boolean;
}

const classes = ({ tipo = 'principal', pequeno, larguraToda }: Aparencia) =>
  ['botao', `botao-${tipo}`, pequeno && 'botao-pequeno', larguraToda && 'botao-largo'].filter(Boolean).join(' ');

export function Botao({ tipo, pequeno, larguraToda, ...resto }: Aparencia & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={classes({ tipo, pequeno, larguraToda })} {...resto} />;
}

/** Leva para outra tela do app. */
export function BotaoLink({ tipo, pequeno, larguraToda, ...resto }: Aparencia & LinkProps) {
  return <Link className={classes({ tipo, pequeno, larguraToda })} {...resto} />;
}

/** Abre um endereço fora do app. */
export function BotaoExterno({ tipo, pequeno, larguraToda, ...resto }: Aparencia & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={classes({ tipo, pequeno, larguraToda })} target="_blank" rel="noopener noreferrer" {...resto} />;
}

/** Botão só com um símbolo. O `rotulo` é lido pelo leitor de tela. */
export function BotaoSimbolo({ rotulo, ...resto }: { rotulo: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="botao-simbolo" aria-label={rotulo} {...resto} />;
}
