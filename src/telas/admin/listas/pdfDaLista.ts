import { jsPDF } from 'jspdf';
import type { ListaDeObrigacao } from '../../../dados/tipos';
import { baixarArquivo } from '../../../utilitarios/aparelho';
import { dataCurta } from '../../../utilitarios/datas';
import { nomeDeArquivo } from '../../../utilitarios/textos';

/** Medidas em milímetros, folha A4. */
const LARGURA = 210;
const MARGEM = 18;
const DIREITA = LARGURA - MARGEM;
const AZUL = [28, 106, 163] as const;
const VERDE = [46, 139, 87] as const;
const PRETO = 25;

export function baixarPdfDaLista(casa: string, lista: ListaDeObrigacao, dono: string) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = 24;
  const novaPaginaSePassarDe = (limite: number) => {
    if (y <= limite) return;
    pdf.addPage();
    y = 20;
  };

  pdf.setFont('times', 'bold').setFontSize(22).setTextColor(...AZUL).text(casa, MARGEM, y);
  y += 7;
  pdf.setFont('helvetica', 'normal').setFontSize(11).setTextColor(90).text('Lista de itens para obrigação', MARGEM, y);
  y += 4;
  pdf.setDrawColor(...VERDE).setLineWidth(0.8).line(MARGEM, y, DIREITA, y);
  y += 10;

  pdf.setTextColor(PRETO);
  const informacoes = { Obrigação: lista.titulo, 'Filho(a)': dono, Data: dataCurta(lista.data) };
  for (const [nome, valor] of Object.entries(informacoes)) {
    if (!valor) continue;
    pdf.setFont('helvetica', 'bold').text(`${nome}:`, MARGEM, y);
    const depoisDoNome = MARGEM + pdf.getTextWidth(`${nome}: `) + 2;
    pdf.setFont('helvetica', 'normal').text(valor, depoisDoNome, y);
    y += 6.5;
  }
  y += 5;

  for (const bloco of lista.blocos) {
    novaPaginaSePassarDe(255);
    pdf.setFont('times', 'bold').setFontSize(15).setTextColor(...AZUL).text(bloco.nome, MARGEM, y);
    pdf.setFontSize(11).setTextColor(PRETO);
    y += 8;
    for (const item of bloco.itens) {
      novaPaginaSePassarDe(280);
      pdf.setDrawColor(140).setLineWidth(0.3).rect(MARGEM, y - 3.6, 4, 4);
      if (item.separado) pdf.setFont('helvetica', 'bold').text('x', MARGEM + 0.9, y - 0.3);
      pdf.setFont('helvetica', 'normal').text(pdf.splitTextToSize(item.nome, 130)[0], MARGEM + 7, y);
      pdf.setFont('helvetica', 'bold').text(item.quantidade, DIREITA, y, { align: 'right' });
      pdf.setDrawColor(215).line(MARGEM, y + 2.6, DIREITA, y + 2.6);
      y += 8.5;
    }
    y += 6;
  }

  const nome = nomeDeArquivo(['Lista', lista.titulo, lista.filho && `- ${dono}`].filter(Boolean).join(' '));
  baixarArquivo(`${nome}.pdf`, pdf.output('blob'));
}
