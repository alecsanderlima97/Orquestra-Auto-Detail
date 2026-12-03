import React, { useEffect, useRef, useState } from 'react';
import { Cloud, CloudOff, Loader2, CheckCircle2, AlertTriangle, HardDrive } from 'lucide-react';
import { useData } from '../context/DataContext';

const ERROR_TEXT = {
  offline: 'Sem internet. Os dados ficam no aparelho e serão enviados quando a conexão voltar.',
  permission: 'Sem permissão para salvar na nuvem. Entre novamente ou fale com o suporte.',
  'too-large': 'Os dados passaram do limite da nuvem (geralmente por fotos). Fale com o suporte.',
  mismatch: 'Os dados foram enviados, mas a conferência não bateu. Tente de novo.',
  loading: 'Ainda carregando os dados da nuvem. Aguarde alguns segundos.',
  unknown: 'Não foi possível salvar na nuvem. Uma nova tentativa será feita em instantes.'
};

const formatTime = (date) => (date ? date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '');

/** Mostra se os dados estão salvos na nuvem e permite forçar o envio com conferência. */
const CloudSyncBadge = () => {
  const { cloudStatus, syncNow } = useData();
  const [open, setOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const state = cloudStatus?.state || 'loading';
  const view = {
    local: { icon: HardDrive, label: 'Só neste aparelho', tone: 'warn' },
    loading: { icon: Loader2, label: 'Conectando…', tone: 'muted', spin: true },
    saving: { icon: Loader2, label: 'Salvando…', tone: 'muted', spin: true },
    saved: { icon: Cloud, label: `Salvo na nuvem ${formatTime(cloudStatus.savedAt)}`.trim(), tone: 'ok' },
    error: { icon: CloudOff, label: 'Não salvo na nuvem', tone: 'error' }
  }[state] || { icon: Cloud, label: '', tone: 'muted' };
  const Icon = view.icon;

  const handleSync = async () => {
    setChecking(true);
    setResult(null);
    try {
      setResult(await syncNow());
    } catch {
      setResult({ ok: false, error: 'unknown' });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="cloud-sync" ref={boxRef}>
      <button
        type="button"
        className={`cloud-sync-badge tone-${view.tone}`}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        aria-expanded={open}
        aria-label={`${view.label}. Abrir detalhes do salvamento.`}
      >
        <Icon size={16} className={view.spin ? 'cloud-spin' : ''} aria-hidden="true" />
        <span className="cloud-sync-label">{view.label}</span>
      </button>

      {open ? (
        <div className="cloud-sync-panel" role="dialog" aria-label="Salvamento na nuvem">
          <strong>Salvamento na nuvem</strong>
          {state === 'local' ? (
            <p>Esta conta não está ligada a uma empresa. Os dados ficam apenas neste navegador. Use "Exportar backup" no menu do usuário.</p>
          ) : (
            <p>
              Tudo o que é lançado é enviado automaticamente.
              {cloudStatus.savedAt ? ` Último envio: ${formatTime(cloudStatus.savedAt)}.` : ''}
            </p>
          )}
          {state === 'error' && cloudStatus.error ? <p className="cloud-sync-error">{ERROR_TEXT[cloudStatus.error] || ERROR_TEXT.unknown}</p> : null}

          {state !== 'local' ? (
            <button type="button" className="cloud-sync-action" onClick={handleSync} disabled={checking}>
              {checking ? <Loader2 size={16} className="cloud-spin" aria-hidden="true" /> : <Cloud size={16} aria-hidden="true" />}
              {checking ? 'Enviando e conferindo…' : 'Salvar na nuvem agora'}
            </button>
          ) : null}

          {result ? (
            <div className={`cloud-sync-result ${result.ok ? 'ok' : 'error'}`} role="status">
              {result.ok ? (
                <>
                  <CheckCircle2 size={16} aria-hidden="true" /> Conferido na nuvem: {result.counts.clientes} clientes,{' '}
                  {result.counts.agendamentos} agendamentos, {result.counts.financeiro} lançamentos financeiros,{' '}
                  {result.counts.estoque} itens de estoque e {result.counts.servicos} serviços.
                </>
              ) : (
                <><AlertTriangle size={16} aria-hidden="true" /> {ERROR_TEXT[result.error] || ERROR_TEXT.unknown}</>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default CloudSyncBadge;
