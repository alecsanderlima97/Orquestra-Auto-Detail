import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Plus, Send, Trash2, X, RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { businessName, whatsappUrl } from '../lib/whatsapp';
import { calcularTotais, dataValidade, formatBRL, mensagemOrcamento, portesDoServico } from '../lib/orcamento';

const veiculoTexto = (v) => (v ? [v.marca, v.modelo].filter(Boolean).join(' ') + (v.placa ? ` (${v.placa})` : '') : '');

const OrcamentoModal = ({ isOpen, onClose, cliente }) => {
  const { servicos, userProfile, orcamentos, addOrcamento, updateOrcamento } = useData();
  const veiculos = useMemo(() => (Array.isArray(cliente?.veiculos) ? cliente.veiculos : []), [cliente]);
  // O componente é montado de novo a cada cliente (key no pai), então o estado já nasce limpo.
  const [veiculoId, setVeiculoId] = useState(() => (veiculos[0]?.id != null ? String(veiculos[0].id) : ''));
  const [servicoId, setServicoId] = useState('');
  const [porte, setPorte] = useState('Pequeno');
  const [avulso, setAvulso] = useState({ nome: '', valor: '' });
  const [itens, setItens] = useState([]);
  const [desconto, setDesconto] = useState('');
  const [validade, setValidade] = useState(dataValidade());
  const [observacoes, setObservacoes] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !cliente) return null;

  const servico = servicos.find((s) => String(s.id) === String(servicoId));
  const portes = servico ? portesDoServico(servico) : [];
  const veiculo = veiculos.find((v) => String(v.id) === String(veiculoId));
  const totais = calcularTotais(itens, desconto);
  const empresa = businessName(userProfile);
  const anteriores = orcamentos
    .filter((o) => String(o.clienteId) === String(cliente.id))
    .sort((a, b) => (b.numero || 0) - (a.numero || 0))
    .slice(0, 5);

  const adicionarServico = () => {
    if (!servico) return;
    const escolhido = portes.find((p) => p.nome === porte) || portes[0];
    setItens((prev) => [...prev, { key: `${Date.now()}-${prev.length}`, servicoId: String(servico.id), nome: servico.nome, porte: escolhido.nome, valor: escolhido.valor, quantidade: 1 }]);
    setServicoId('');
    setPorte('Pequeno');
    setErro('');
  };

  const adicionarAvulso = () => {
    const nome = avulso.nome.trim();
    const valor = Number(String(avulso.valor).replace(',', '.'));
    if (!nome || !Number.isFinite(valor) || valor <= 0) {
      setErro('Informe a descrição e o valor do item avulso.');
      return;
    }
    setItens((prev) => [...prev, { key: `${Date.now()}-${prev.length}`, servicoId: null, nome, porte: '', valor, quantidade: 1 }]);
    setAvulso({ nome: '', valor: '' });
    setErro('');
  };

  const alterarItem = (key, campo, valor) => setItens((prev) => prev.map((i) => (i.key === key ? { ...i, [campo]: valor } : i)));
  const removerItem = (key) => setItens((prev) => prev.filter((i) => i.key !== key));

  const enviar = () => {
    if (!itens.length) {
      setErro('Adicione pelo menos um serviço ao orçamento.');
      return;
    }
    if (!String(cliente.telefone || '').replace(/\D/g, '')) {
      setErro('Este cliente não tem WhatsApp cadastrado. Edite o cadastro e tente de novo.');
      return;
    }
    const dados = {
      clienteId: cliente.id,
      clienteNome: cliente.nome,
      telefone: cliente.telefone,
      veiculo: veiculoTexto(veiculo),
      itens: itens.map((item) => ({ servicoId: item.servicoId, nome: item.nome, porte: item.porte, valor: Number(item.valor) || 0, quantidade: Math.max(1, Number(item.quantidade) || 1) })),
      desconto: totais.desconto,
      total: totais.total,
      validade,
      observacoes: observacoes.trim(),
      status: 'enviado'
    };
    const { numero } = addOrcamento(dados);
    const texto = mensagemOrcamento({ ...dados, empresa, numero });
    window.open(whatsappUrl(cliente.telefone, texto), '_blank');
    onClose();
  };

  const reenviar = (orc) => {
    const texto = mensagemOrcamento({ ...orc, empresa });
    window.open(whatsappUrl(orc.telefone || cliente.telefone, texto), '_blank');
    updateOrcamento(orc.id, { reenviadoEm: new Date().toISOString() });
  };

  return (
    <div className="orc-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="orc-modal card" role="dialog" aria-modal="true" aria-labelledby="orc-title">
        <header className="orc-header">
          <div>
            <h2 id="orc-title"><FileText size={20} aria-hidden="true" /> Novo orçamento</h2>
            <p>{cliente.nome}</p>
          </div>
          <button type="button" className="orc-icon-btn" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
        </header>

        {veiculos.length > 0 ? (
          <label className="orc-field">
            <span>Veículo</span>
            <select value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)}>
              {veiculos.map((v) => <option key={v.id} value={v.id}>{veiculoTexto(v) || 'Veículo sem nome'}</option>)}
            </select>
          </label>
        ) : null}

        <div className="orc-add">
          <label className="orc-field">
            <span>Serviço do catálogo</span>
            <select value={servicoId} onChange={(e) => { setServicoId(e.target.value); setPorte('Pequeno'); }}>
              <option value="">Escolha um serviço…</option>
              {servicos.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
          </label>
          {portes.length > 1 ? (
            <label className="orc-field">
              <span>Porte</span>
              <select value={porte} onChange={(e) => setPorte(e.target.value)}>
                {portes.map((p) => <option key={p.nome} value={p.nome}>{p.nome} · {formatBRL(p.valor)}</option>)}
              </select>
            </label>
          ) : null}
          <button type="button" className="orc-btn-secondary" onClick={adicionarServico} disabled={!servico}>
            <Plus size={16} aria-hidden="true" /> Adicionar
          </button>
        </div>

        <div className="orc-add">
          <label className="orc-field">
            <span>Item avulso (opcional)</span>
            <input value={avulso.nome} onChange={(e) => setAvulso((a) => ({ ...a, nome: e.target.value }))} placeholder="Ex.: Remoção de chuva ácida" maxLength={80} />
          </label>
          <label className="orc-field orc-field-sm">
            <span>Valor (R$)</span>
            <input inputMode="decimal" value={avulso.valor} onChange={(e) => setAvulso((a) => ({ ...a, valor: e.target.value }))} placeholder="0,00" />
          </label>
          <button type="button" className="orc-btn-secondary" onClick={adicionarAvulso}>
            <Plus size={16} aria-hidden="true" /> Adicionar
          </button>
        </div>

        {itens.length === 0 ? (
          <p className="orc-empty">Nenhum item ainda. Adicione serviços do catálogo ou um item avulso.</p>
        ) : (
          <ul className="orc-itens">
            {itens.map((item) => (
              <li key={item.key}>
                <div className="orc-item-name">
                  <strong>{item.nome}</strong>
                  {item.porte && item.porte !== 'Pequeno' ? <span>{item.porte}</span> : null}
                </div>
                <label className="orc-qty">
                  <span className="sr-only">Quantidade</span>
                  <input type="number" min="1" value={item.quantidade} onChange={(e) => alterarItem(item.key, 'quantidade', e.target.value)} aria-label={`Quantidade de ${item.nome}`} />
                </label>
                <label className="orc-price">
                  <span className="sr-only">Valor</span>
                  <input type="number" min="0" step="0.01" value={item.valor} onChange={(e) => alterarItem(item.key, 'valor', e.target.value)} aria-label={`Valor de ${item.nome}`} />
                </label>
                <button type="button" className="orc-icon-btn danger" onClick={() => removerItem(item.key)} aria-label={`Remover ${item.nome}`}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        )}

        <div className="orc-grid">
          <label className="orc-field">
            <span>Desconto (R$)</span>
            <input type="number" min="0" step="0.01" value={desconto} onChange={(e) => setDesconto(e.target.value)} placeholder="0,00" />
          </label>
          <label className="orc-field">
            <span>Válido até</span>
            <input type="date" value={validade} onChange={(e) => setValidade(e.target.value)} />
          </label>
        </div>

        <label className="orc-field">
          <span>Observações (opcional)</span>
          <textarea rows={2} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} maxLength={300} placeholder="Ex.: Pagamento em até 3x no cartão." />
        </label>

        <div className="orc-total">
          {totais.desconto > 0 ? <span>Subtotal {formatBRL(totais.subtotal)} · Desconto {formatBRL(totais.desconto)}</span> : null}
          <strong>Total: {formatBRL(totais.total)}</strong>
        </div>

        {erro ? <p className="orc-error" role="alert">{erro}</p> : null}

        <div className="orc-actions">
          <button type="button" className="orc-btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="button" className="orc-btn-primary" onClick={enviar}>
            <Send size={16} aria-hidden="true" /> Enviar no WhatsApp
          </button>
        </div>

        {anteriores.length > 0 ? (
          <section className="orc-history" aria-label="Orçamentos anteriores">
            <h3>Orçamentos anteriores</h3>
            <ul>
              {anteriores.map((o) => (
                <li key={o.id}>
                  <span>nº {String(o.numero).padStart(4, '0')} · {new Date(o.criadoEm).toLocaleDateString('pt-BR')} · <strong>{formatBRL(o.total)}</strong></span>
                  <button type="button" className="orc-link-btn" onClick={() => reenviar(o)}><RotateCcw size={14} aria-hidden="true" /> Reenviar</button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
};

export default OrcamentoModal;
