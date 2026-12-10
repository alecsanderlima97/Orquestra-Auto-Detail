// Regras puras do orçamento: totais e texto enviado ao cliente pelo WhatsApp.

export const VALIDADE_PADRAO_DIAS = 7;

const toNumber = (value) => {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const formatBRL = (value) => toNumber(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Portes de um serviço do catálogo: "Pequeno" usa o preço base, os demais vêm de categorias. */
export function portesDoServico(servico) {
  const base = { nome: 'Pequeno', valor: toNumber(servico?.preco) };
  const extras = (Array.isArray(servico?.categorias) ? servico.categorias : [])
    .filter((c) => String(c?.nome || '').trim())
    .map((c) => ({ nome: String(c.nome).trim(), valor: toNumber(c.valor) }));
  return [base, ...extras];
}

/** Subtotal, desconto (nunca maior que o subtotal) e total. */
export function calcularTotais(itens = [], desconto = 0) {
  const subtotal = itens.reduce((soma, item) => soma + toNumber(item?.valor) * Math.max(1, toNumber(item?.quantidade) || 1), 0);
  const descontoAplicado = Math.min(Math.max(0, toNumber(desconto)), subtotal);
  return { subtotal, desconto: descontoAplicado, total: subtotal - descontoAplicado };
}

/** "AAAA-MM-DD" daqui a N dias (horário local). */
export function dataValidade(dias = VALIDADE_PADRAO_DIAS, hoje = new Date()) {
  const d = new Date(hoje);
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const dataBR = (iso) => {
  const [y, m, d] = String(iso || '').split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

/** Texto do orçamento para o WhatsApp (negrito com *). */
export function mensagemOrcamento({ empresa, numero, clienteNome, veiculo, itens = [], desconto = 0, validade, observacoes }) {
  const { subtotal, desconto: desc, total } = calcularTotais(itens, desconto);
  const primeiroNome = String(clienteNome || '').trim().split(/\s+/)[0] || 'tudo bem';
  const linhas = [
    `*Orçamento${numero ? ` nº ${String(numero).padStart(4, '0')}` : ''} · ${empresa}*`,
    '',
    `Olá, ${primeiroNome}! Segue o orçamento${veiculo ? ` para o seu *${veiculo}*` : ''}:`,
    ''
  ];
  itens.forEach((item) => {
    const qtd = Math.max(1, toNumber(item.quantidade) || 1);
    const nome = item.porte && item.porte !== 'Pequeno' ? `${item.nome} (${item.porte})` : item.nome;
    linhas.push(`• ${qtd > 1 ? `${qtd}x ` : ''}${nome}: ${formatBRL(toNumber(item.valor) * qtd)}`);
  });
  linhas.push('');
  if (desc > 0) {
    linhas.push(`Subtotal: ${formatBRL(subtotal)}`);
    linhas.push(`Desconto: -${formatBRL(desc)}`);
  }
  linhas.push(`*Total: ${formatBRL(total)}*`);
  if (validade) linhas.push(`Válido até ${dataBR(validade)}.`);
  if (String(observacoes || '').trim()) linhas.push('', `Obs.: ${String(observacoes).trim()}`);
  linhas.push('', 'Para agendar, é só responder esta mensagem. 🚗✨');
  return linhas.join('\n');
}
