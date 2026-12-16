import { Download } from 'lucide-react';

function isAppleMobile() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isAndroid() {
  return /Android/i.test(navigator.userAgent);
}

export default function InstallApp() {
  if (isAppleMobile()) {
    return (
      <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.5, color: '#eee' }}>
        No iPhone, o APK não instala. No Safari, toque em Compartilhar e depois em
        “Adicionar à Tela de Início”.
      </p>
    );
  }

  if (!isAndroid()) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <a
        href="/Orquestra-Auto-Detail.apk"
        download="Orquestra-Auto-Detail.apk"
        className="orc-btn-secondary"
        style={{ color: 'white', fontSize: 14, textDecoration: 'none' }}
      >
        <Download size={17} aria-hidden="true" /> Baixar app Android (APK)
      </a>
      <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, color: '#eee' }}>
        Depois do download, abra o arquivo e toque em “Instalar”.
      </p>
    </div>
  );
}
