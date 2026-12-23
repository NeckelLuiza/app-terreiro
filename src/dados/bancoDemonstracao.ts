import { hojeMais, mesAtual, somarMeses } from '../utilitarios/datas';
import type { Banco, Registro } from './banco';
import type { Acesso, Colecoes, ConfiguracaoDaCasa, NomeDeColecao, Usuario } from './tipos';

/** Dados inventados, nada é salvo. Serve para ver o app antes de ligar o banco. */

const NOMES = ['Aparecida', 'Benedito', 'Conceição', 'Davi', 'Eunice', 'Francisco', 'Geralda', 'Helena'].map(
  (nome) => `${nome} Exemplo`,
);

function criarRegistros(): Registro[] {
  const registros: Registro[] = [];
  const por = <C extends NomeDeColecao>(colecao: C, id: string, dados: Omit<Colecoes[C], 'id'>) =>
    registros.push({ colecao, id, dados: dados as Record<string, unknown> });
  const mes = (quantos: number) => somarMeses(mesAtual(), quantos);

  const configuracao: Partial<ConfiguracaoDaCasa> = { cobrarDesde: mes(-2) };
  registros.push({ colecao: 'configuracao', id: 'casa', dados: configuracao });

  NOMES.forEach((nome, i) => {
    const filho = `f${i}`;
    const dia = String(3 + i * 3).padStart(2, '0');
    por('filhos', filho, {
      nome,
      status: 'Ativo',
      orixa: ['Ogum', 'Iemanjá', 'Oxum', 'Xangô'][i % 4],
      funcao: 'A definir',
      nascimento: `${1945 + i * 6}-${mesAtual().slice(5)}-${dia}`,
    });
    for (let k = -2; k <= 0; k++) {
      if ((i + k) % 3) por('mensalidades', `${mes(k)}_${filho}`, { mes: mes(k), filho, valor: 50, data: `${mes(k)}-08` });
    }
    const sumido = i === 5;
    const data = hojeMais(sumido ? -45 : -7);
    por('presencas', `${data}_${filho}`, { filho, data, evento: sumido ? '' : 'e0' });
  });

  por('eventos', 'e0', { titulo: 'Gira de Caboclo', tipo: 'Gira', data: hojeMais(-7), hora: '19:30' });
  por('eventos', 'e1', { titulo: 'Desenvolvimento', tipo: 'Desenvolvimento', data: hojeMais(0), hora: '20:00', observacoes: 'Vir de roupa branca.' });
  por('eventos', 'e2', { titulo: 'Gira de Preto Velho', tipo: 'Gira', data: hojeMais(4), hora: '19:30', observacoes: 'Trazer uma vela branca.' });
  por('eventos', 'e3', { titulo: 'Mutirão de limpeza', tipo: 'Mutirão / Limpeza', data: hojeMais(11), hora: '09:00' });

  por('homenagens', 'h1', {
    nome: 'Festa de Iemanjá',
    data: hojeMais(18),
    valor: 40,
    observacoes: 'Entrega das flores no mar ao entardecer.',
    itens: [
      { id: 'i1', categoria: 'Flores', nome: 'Rosas brancas', quantidade: 12, unidade: 'un' },
      { id: 'i2', categoria: 'Velas', nome: 'Vela azul', quantidade: 6, unidade: 'un' },
      { id: 'i3', categoria: 'Comidas', nome: 'Manjar', quantidade: 2, unidade: 'un' },
    ],
  });
  por('itensQueLevam', 'f1', { nome: NOMES[1], filho: 'f1', itens: { h1_i1: 6 } });

  por('listas', 'l1', {
    titulo: 'Amaci',
    filho: '',
    data: hojeMais(11),
    blocos: [
      {
        id: 'b1',
        nome: 'Oxalá',
        itens: [
          { id: 'a', nome: 'Vela branca', quantidade: '7', separado: false },
          { id: 'b', nome: 'Boldo', quantidade: '1 maço', separado: false },
        ],
      },
    ],
  });
  por('lanches', 'n1', { descricao: 'Lanches da gira', data: hojeMais(-7), vendido: 320, gasto: 140 });
  por('estoque', 's1', { nome: 'Vela branca', categoria: 'Velas', unidade: 'un', quantidade: 8, minimo: 20 });
  return registros;
}

export interface BancoDemonstracao extends Banco {
  entrarNaDemonstracao(admin: boolean): Promise<Usuario>;
}

export function criarBancoDemonstracao(): BancoDemonstracao {
  const registros = criarRegistros();
  const acessos: Acesso[] = NOMES.slice(0, 3).map((_, i) => ({
    filho: `f${i}`,
    codigo: `DEMA222${i + 2}`,
    entrou: i < 2 ? new Date().toISOString() : null,
  }));
  const enderecos: Record<string, string> = {};
  const FILHO: Usuario = { admin: false, filho: 'f0', nome: NOMES[0] };
  const ADMIN: Usuario = { admin: true, filho: null, nome: null };
  let usuario: Usuario = { admin: false, filho: null, nome: null };

  const posicao = (colecao: string, id: string) => registros.findIndex((r) => r.colecao === colecao && r.id === id);

  return {
    demonstracao: true,
    quemSou: async () => usuario,
    entrarNaDemonstracao: async (admin) => (usuario = admin ? ADMIN : FILHO),
    entrarComCodigo: async () => (usuario = FILHO),
    entrarComoAdmin: async () => (usuario = ADMIN),
    sair: async () => {},
    ligarFicha: async (filho) => {
      const nome = registros[posicao('filhos', filho)]?.dados.nome as string | undefined;
      return (usuario = { admin: true, filho: filho || null, nome: nome ?? null });
    },

    lerTudo: async () => [...registros],
    gravar: async (novos) =>
      novos.forEach((novo) => {
        const i = posicao(novo.colecao, novo.id);
        if (i < 0) registros.push(novo);
        else registros[i] = novo;
      }),
    apagar: async (colecao, ids) =>
      ids.forEach((id) => {
        const i = posicao(colecao, id);
        if (i >= 0) registros.splice(i, 1);
      }),
    acompanharMudancas: () => {},

    lerAcessos: async () => [...acessos],
    codigoDoFilho: async (filho, trocar) => {
      const i = acessos.findIndex((a) => a.filho === filho);
      if (i >= 0 && !trocar) return acessos[i].codigo;
      const codigo = Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X');
      if (i >= 0) acessos.splice(i, 1);
      acessos.push({ filho, codigo, entrou: null });
      return codigo;
    },
    tirarAcesso: async (filho) => {
      const i = acessos.findIndex((a) => a.filho === filho);
      if (i >= 0) acessos.splice(i, 1);
    },

    enviarArquivo: async (caminho, arquivo) => {
      enderecos[caminho] = URL.createObjectURL(arquivo);
    },
    enderecosDosArquivos: async (caminhos) => Object.fromEntries(caminhos.map((c) => [c, enderecos[c]])),
    apagarArquivos: async () => {},
  };
}
