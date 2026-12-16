import { useState, useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';

// O navegador pode oferecer a instalação antes da montagem do painel.
const standalone = window.matchMedia('(display-mode: standalone)');
let installed = false;
let pendingPrompt = null;

function capturePrompt(event) {
  event.preventDefault();
  pendingPrompt = event;
}

function markInstalled() {
  installed = true;
  pendingPrompt = null;
}

window.addEventListener('beforeinstallprompt', capturePrompt);
window.addEventListener('appinstalled', markInstalled);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('beforeinstallprompt', capturePrompt);
    window.removeEventListener('appinstalled', markInstalled);
  });
}

function subscribe(update) {
  standalone.addEventListener('change', update);
  window.addEventListener('appinstalled', update);
  window.addEventListener('beforeinstallprompt', update);
  return () => {
    standalone.removeEventListener('change', update);
    window.removeEventListener('appinstalled', update);
    window.removeEventListener('beforeinstallprompt', update);
  };
}

function installState() {
  if (installed || standalone.matches || navigator.standalone) return 'installed';
  return pendingPrompt ? 'ready' : 'manual';
}

function instructions() {
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'No Safari, toque em Compartilhar, depois em “Adicionar à Tela de Início” e confirme em “Adicionar”.';
  }
  if (/Android/.test(navigator.userAgent)) {
    return 'O navegador não ofereceu a instalação automática. Procure “Adicionar à tela inicial” no menu. Se a opção não aparecer, salve o site nos Favoritos do Chrome. Na tela inicial, pressione uma área vazia e procure o widget de favoritos do Chrome.';
  }
  return 'A instalação automática está indisponível. Procure “Instalar aplicativo” na barra de endereço ou no menu do navegador. Você também pode salvar este site nos favoritos.';
}

export default function InstallApp() {
  const state = useSyncExternalStore(subscribe, installState);
  const [showHelp, setShowHelp] = useState(false);
  if (state === 'installed') return null;

  async function install() {
    const prompt = pendingPrompt;
    if (!prompt) {
      setShowHelp(!showHelp);
      return;
    }
    pendingPrompt = null;
    setShowHelp(false);
    try {
      await prompt.prompt();
    } catch {
      setShowHelp(true);
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <button type="button" className="orc-btn-secondary" onClick={install}
        style={{ color: 'white', fontSize: 14 }}>
        <Download size={17} aria-hidden="true" /> Instalar aplicativo
      </button>
      <a
        href="/Orquestra-Auto-Detail.apk"
        download="Orquestra-Auto-Detail.apk"
        className="orc-btn-secondary"
        style={{ color: 'white', fontSize: 14, marginTop: 8, textDecoration: 'none' }}
      >
        <Download size={17} aria-hidden="true" /> Baixar app Android (APK)
      </a>
      {showHelp && (
        <p role="status" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, color: '#eee' }}>
          {state === 'ready' ? 'Instalação disponível. Toque novamente em “Instalar aplicativo”.' : instructions()}
        </p>
      )}
    </div>
  );
}
