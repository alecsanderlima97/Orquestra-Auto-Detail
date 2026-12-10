import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularTotais, dataValidade, mensagemOrcamento, portesDoServico } from './orcamento.js';

test('portes: Pequeno usa o preço base e ignora categorias sem nome', () => {
  const portes = portesDoServico({ preco: 150, categorias: [{ nome: 'Médio', valor: 180 }, { valor: 999 }] });
  assert.deepEqual(portes, [{ nome: 'Pequeno', valor: 150 }, { nome: 'Médio', valor: 180 }]);
});

test('totais: soma quantidade e limita o desconto ao subtotal', () => {
  const itens = [{ valor: 100, quantidade: 2 }, { valor: '50,5' }];
  assert.deepEqual(calcularTotais(itens, 30), { subtotal: 250.5, desconto: 30, total: 220.5 });
  assert.equal(calcularTotais(itens, 9999).total, 0);
  assert.equal(calcularTotais(itens, -10).desconto, 0);
});

test('validade: soma dias à data de hoje', () => {
  assert.equal(dataValidade(7, new Date(2026, 11, 28)), '2027-01-04');
});

test('mensagem: traz empresa, itens com porte, desconto, total e validade', () => {
  const msg = mensagemOrcamento({
    empresa: 'Alisson Estética Automotiva', numero: 3, clienteNome: 'Danilo Martins', veiculo: 'Onix (ABC1D23)',
    itens: [{ nome: 'Limpeza Técnica', porte: 'Médio', valor: 180 }, { nome: 'Cristalização', porte: 'Pequeno', valor: 300 }],
    desconto: 30, validade: '2026-12-17', observacoes: 'Inclui aromatizante.'
  });
  assert.match(msg, /Orçamento nº 0003 · Alisson Estética Automotiva/);
  assert.match(msg, /Olá, Danilo!/);
  assert.match(msg, /Limpeza Técnica \(Médio\)/);
  assert.match(msg, /• Cristalização: R\$\s?300,00/);
  assert.match(msg, /Desconto: -R\$\s?30,00/);
  assert.match(msg, /\*Total: R\$\s?450,00\*/);
  assert.match(msg, /Válido até 17\/12\/2026/);
  assert.match(msg, /Obs\.: Inclui aromatizante\./);
});
