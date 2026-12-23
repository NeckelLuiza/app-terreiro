import { confirmar } from '../../../componentes/dialogo/dialogos';
import { casaAgora, salvarVarios } from '../../../dados/casa';
import { SITUACOES } from '../../../dados/opcoes';
import type { Situacao } from '../../../dados/tipos';
import { avisar } from '../../../utilitarios/aviso';
import { plural, simplificar } from '../../../utilitarios/textos';
import { FILHO_NOVO, type DadosDoFilho } from './camposDoFilho';

/** Nome da coluna na planilha (sem acento) → campo da ficha. */
const COLUNAS: Record<string, keyof DadosDoFilho> = {
  nome: 'nome',
  telefone: 'telefone',
  tel: 'telefone',
  whatsapp: 'telefone',
  celular: 'telefone',
  orixa: 'orixa',
  junto: 'segundoOrixa',
  guias: 'guias',
  funcao: 'funcao',
  cargo: 'funcao',
  situacao: 'status',
  status: 'status',
  obs: 'observacoes',
  observacoes: 'observacoes',
};

export function escolherPlanilha(aoImportar: () => void) {
  const seletor = document.createElement('input');
  seletor.type = 'file';
  seletor.accept = '.csv,text/csv';
  seletor.onchange = () => seletor.files?.[0] && importar(seletor.files[0], aoImportar);
  seletor.click();
}

async function importar(arquivo: File, aoImportar: () => void) {
  const [cabecalho = [], ...linhas] = separarCSV(await lerTexto(arquivo));
  const campos = cabecalho.map((coluna) => COLUNAS[simplificar(coluna)]);
  if (!campos.includes('nome')) return avisar('A planilha precisa ter uma coluna chamada "nome"');

  const jaCadastrados = new Set(casaAgora().dados.filhos.map((f) => simplificar(f.nome)));
  const novos: DadosDoFilho[] = [];
  let repetidos = 0;
  for (const linha of linhas) {
    const filho = lerFilho(campos, linha);
    if (!filho.nome) continue;
    if (jaCadastrados.has(simplificar(filho.nome))) {
      repetidos++;
      continue;
    }
    jaCadastrados.add(simplificar(filho.nome));
    novos.push(filho);
  }
  if (!novos.length) return avisar(repetidos ? 'Todos já estavam cadastrados' : 'Nenhum nome encontrado na planilha');

  const deFora = repetidos ? ` ${repetidos} com nome repetido ou já cadastrado ${plural(repetidos, 'fica', 'ficam')} de fora.` : '';
  confirmar(
    `Cadastrar ${novos.length} ${plural(novos.length, 'filho', 'filhos')}?${deFora}`,
    async () => {
      if (!(await salvarVarios('filhos', novos))) return;
      avisar('Filhos cadastrados');
      aoImportar();
    },
    'Cadastrar',
  );
}

function lerFilho(campos: (keyof DadosDoFilho | undefined)[], linha: string[]): DadosDoFilho {
  const preenchidos = campos.flatMap((campo, i) => (campo && linha[i]?.trim() ? [[campo, linha[i].trim()]] : []));
  const filho: DadosDoFilho = { nome: '', ...FILHO_NOVO, ...Object.fromEntries(preenchidos) };
  if (!SITUACOES.includes(filho.status as Situacao)) filho.status = 'Ativo';
  return filho;
}

/** O Excel costuma salvar em windows-1252 em vez de UTF-8. */
async function lerTexto(arquivo: File): Promise<string> {
  const conteudo = await arquivo.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(conteudo);
  } catch {
    return new TextDecoder('windows-1252').decode(conteudo);
  }
}

/** Aceita vírgula ou ponto e vírgula, e textos entre aspas. */
function separarCSV(texto: string): string[][] {
  const primeiraLinha = texto.split('\n')[0];
  const separador = primeiraLinha.split(';').length > primeiraLinha.split(',').length ? ';' : ',';
  const linhas: string[][] = [[]];
  let celula = '';
  let entreAspas = false;
  const fecharCelula = () => {
    linhas.at(-1)!.push(celula);
    celula = '';
  };
  for (let i = 0; i < texto.length; i++) {
    const letra = texto[i];
    if (entreAspas) {
      if (letra !== '"') celula += letra;
      else if (texto[i + 1] === '"') celula += texto[i++];
      else entreAspas = false;
    } else if (letra === '"') entreAspas = true;
    else if (letra === separador) fecharCelula();
    else if (letra === '\n') {
      fecharCelula();
      linhas.push([]);
    } else if (letra !== '\r') celula += letra;
  }
  fecharCelula();
  return linhas.filter((linha) => linha.some((c) => c.trim()));
}
