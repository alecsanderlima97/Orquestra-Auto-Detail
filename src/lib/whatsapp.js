// Links de WhatsApp com texto pronto.
// Usa api.whatsapp.com/send em vez de wa.me: o redirecionamento do wa.me quebra emojis
// fora do plano básico do Unicode (🎂, 🚗...), que chegavam ao cliente como "��".

/** Número só com dígitos e DDI 55 quando vier sem ele. */
export function normalizeWhatsAppPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length <= 11 ? `55${digits}` : digits;
}

/** Link que abre a conversa com a mensagem preenchida. */
export function whatsappUrl(phone, text = '') {
  const params = new URLSearchParams();
  const number = normalizeWhatsAppPhone(phone);
  if (number) params.set('phone', number);
  if (text) params.set('text', text);
  return `https://api.whatsapp.com/send?${params.toString().replace(/\+/g, '%20')}`;
}

/**
 * Nome da estética que contratou o sistema, para assinar as mensagens aos clientes dela.
 * Prioridade: nome definido em Configurações (perfil) > nome da empresa no cadastro.
 */
export function businessName(profile) {
  const fromProfile = String(profile?.nomeEmpresa || '').trim();
  if (fromProfile) return fromProfile;
  try {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const name = String(user?.companyName || '').trim();
    if (name && name.toLowerCase() !== 'empresa') return name;
  } catch {
    // sem usuário salvo
  }
  return 'Estética Automotiva';
}
