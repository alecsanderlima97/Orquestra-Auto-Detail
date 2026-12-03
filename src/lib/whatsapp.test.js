import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWhatsAppPhone, whatsappUrl } from './whatsapp.js';

test('telefone: adiciona 55 quando falta e mantém quando já tem', () => {
  assert.equal(normalizeWhatsAppPhone('(15) 99847-8705'), '5515998478705');
  assert.equal(normalizeWhatsAppPhone('5515998478705'), '5515998478705');
  assert.equal(normalizeWhatsAppPhone(''), '');
});

test('link: emojis e quebras de linha chegam intactos ao WhatsApp', () => {
  const text = 'Parabéns, *Danilo*! 🎂🎉\nFELIZ ANIVERSÁRIO! 🚗✨';
  const url = new URL(whatsappUrl('15998478705', text));
  assert.equal(url.hostname, 'api.whatsapp.com');
  assert.equal(url.searchParams.get('phone'), '5515998478705');
  assert.equal(url.searchParams.get('text'), text);
  assert.ok(!url.search.includes('+'), 'espaços devem ir como %20');
});

test('assinatura: usa o nome definido no perfil quando existir', async () => {
  const { businessName } = await import('./whatsapp.js');
  assert.equal(businessName({ nomeEmpresa: '  Alisson Estética Automotiva ' }), 'Alisson Estética Automotiva');
});
