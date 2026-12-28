'use client';
import React, { useState } from 'react';
import { WishlistAlert } from '../lib/types';
import { Bell, Search, Plus, Trash2, Edit2, Play, Pause, Import, CheckCircle2, Loader2 } from 'lucide-react';

interface WishlistAlertsViewProps {
  alerts: WishlistAlert[];
  onNewAlert: () => void;
  onImportSteam: () => void;
  loadError?: boolean;
  onRefreshAlerts: () => void;
}

export const WishlistAlertsView: React.FC<WishlistAlertsViewProps> = ({
  alerts, loadError,
  onNewAlert,
  onImportSteam,
  onRefreshAlerts
}) => {
  const [saveError, setSaveError] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'reached'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Estado para edição rápida de preço alvo
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [newTargetPrice, setNewTargetPrice] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Contadores dinâmicos
  const activeCount = alerts.filter(a => a.active).length;
  const reachedCount = alerts.filter(a => a.currentPrice > 0 && a.currentPrice <= a.targetPrice).length;

  // Filtragem da lista
  const filteredAlerts = alerts.filter(alert => {
    // Filtro de busca
    if (searchQuery.trim() && !alert.gameName.toLowerCase().includes(searchQuery.toLowerCase().trim())) {
      return false;
    }

    // Filtro por tab
    if (activeTab === 'active') return alert.active;
    if (activeTab === 'reached') return alert.currentPrice > 0 && alert.currentPrice <= alert.targetPrice;
    return true;
  });

  async function saveChange(id: string, change: { status: string } | { conditionValue: number } | null) {
    setActionLoading(id);
    setSaveError(false);
    try {
      if (id.startsWith('local-')) {
        const local: WishlistAlert[] = JSON.parse(localStorage.getItem('gamehunter_local_alerts') || '[]');
        const updated = change ? local.map(item => item.id !== id ? item : {
          ...item,
          ...('status' in change ? { active: change.status === 'ACTIVE' } : { targetPrice: change.conditionValue }),
        }) : local.filter(item => item.id !== id);
        localStorage.setItem('gamehunter_local_alerts', JSON.stringify(updated));
      } else {
        const response = change
          ? await fetch('/api/alerts', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, ...change }),
            })
          : await fetch('/api/alerts?id=' + encodeURIComponent(id), { method: 'DELETE' });
        if (!response.ok) throw new Error();
      }
      setEditingAlertId(null);
      onRefreshAlerts();
    } catch {
      setSaveError(true);
    } finally {
      setActionLoading(null);
    }
  }

  function handleToggleAlert(alert: WishlistAlert) {
    return saveChange(alert.id, { status: alert.active ? 'PAUSED' : 'ACTIVE' });
  }

  function handleDeleteAlert(id: string) {
    if (window.confirm('Tem certeza que deseja remover este alerta de monitoramento?')) {
      return saveChange(id, null);
    }
  }

  function handleSaveEdit(id: string) {
    const parsed = Number(newTargetPrice.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0) return saveChange(id, { conditionValue: parsed });
  }

  // Estatística: Economia acumulada potencial
  const estimatedSavings = alerts.reduce((acc, a) => {
    if (a.active && a.currentPrice > a.targetPrice) {
      return acc + (a.currentPrice - a.targetPrice);
    }
    return acc;
  }, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-6 animate-in fade-in duration-500 pb-12">

      {loadError && <p role="alert">Não foi possível carregar os alertas. <button className="underline" onClick={onRefreshAlerts}>Tentar novamente</button></p>}
      {saveError && <p role="alert">Não foi possível salvar a alteração. Tente novamente.</p>}
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-black tracking-tight mb-2 flex items-center gap-3">
            <Bell className="text-primary hidden sm:block" size={30} /> Meus Alertas de Preço
          </h1>
          <p className="text-muted-foreground text-sm">
            Confira suas metas a cada atualização de preços.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={onImportSteam}
            className="btn-secondary flex-1 md:flex-none flex items-center justify-center gap-1 min-h-11 text-xs sm:text-sm py-2 px-1 sm:px-4 font-bold rounded-xl"
          >
            <Import size={16} /> Importar Steam
          </button>
          <button
            onClick={onNewAlert}
            className="btn-primary flex-1 md:flex-none flex items-center justify-center gap-1 min-h-11 text-xs sm:text-sm py-2 px-1 sm:px-4 font-bold rounded-xl"
          >
            <Plus size={16} /> Criar Novo Alerta
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* Coluna Principal: Lista de Alertas */}
        <div className="lg:col-span-3 min-w-0 space-y-4 sm:space-y-6">

          {/* Barra de Filtros e Busca */}
          <div className="glass-panel p-2.5 rounded-2xl flex flex-col sm:flex-row justify-between gap-2 sm:gap-4 border border-border">
            <div className="flex p-1 bg-secondary/50 rounded-xl">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 sm:flex-none px-1 sm:px-3 min-h-11 rounded-lg text-xs font-bold transition-all ${activeTab === 'all' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Todos ({alerts.length})
              </button>
              <button
                onClick={() => setActiveTab('active')}
                className={`flex-1 sm:flex-none px-1 sm:px-3 min-h-11 rounded-lg text-xs font-bold transition-all ${activeTab === 'active' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Ativos ({activeCount})
              </button>
              <button
                onClick={() => setActiveTab('reached')}
                className={`flex-1 sm:flex-none px-1 sm:px-3 min-h-11 rounded-lg text-xs font-bold transition-all ${activeTab === 'reached' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Atingidos ({reachedCount})
              </button>
            </div>

            <div className="relative sm:w-64 sm:min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={15} />
              <input
                type="text"
                placeholder="Filtrar por nome do jogo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-xl pl-9 pr-3 py-2 min-h-11 text-base sm:text-sm text-foreground focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Lista de Alertas */}
          <div className="space-y-3.5">
            {filteredAlerts.length === 0 ? (
              <div className="glass-panel rounded-2xl p-4 sm:p-10 text-center flex flex-col items-center justify-center min-h-[260px] border border-border">
                <h2 className="text-xl font-bold mb-1 text-foreground">
                  {searchQuery ? 'Nenhum alerta encontrado para a busca' : 'Nenhum alerta cadastrado nesta categoria'}
                </h2>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
                  {searchQuery ? 'Tente pesquisar por outro termo ou limpe o campo.' : 'Escolha um jogo e defina quanto você quer pagar.'}
                </p>
                <div className="flex gap-3">
                  <button onClick={onImportSteam} className="btn-secondary text-xs px-4 py-2 font-bold rounded-xl">
                    Importar da Steam
                  </button>
                  <button onClick={onNewAlert} className="btn-primary text-xs px-4 py-2 font-bold rounded-xl">
                    Criar Primeiro Alerta
                  </button>
                </div>
              </div>
            ) : (
              filteredAlerts.map(alert => {
                const isReached = alert.currentPrice > 0 && alert.currentPrice <= alert.targetPrice;
                const isEditing = editingAlertId === alert.id;
                const isLoadingThis = actionLoading === alert.id;

                return (
                  <div
                    key={alert.id} data-alert-id={alert.id}
                    className={`glass-panel rounded-2xl p-3 sm:p-4 grid grid-cols-[64px_minmax(0,1fr)] sm:flex items-center gap-3 sm:gap-5 transition-all border ${isReached ? 'border-primary/50' : 'border-border hover:border-primary/30'} ${!alert.active ? 'border-dashed' : ''}`}
                  >
                    <div className="w-16 h-16 sm:w-28 sm:h-20 bg-secondary rounded-xl overflow-hidden flex-shrink-0 border border-border">
                      <img
                        src={alert.image || '/logo.png'}
                        alt={alert.gameName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 w-full min-w-0">
                      <h2 className="font-bold text-base text-foreground mb-1 break-words">{alert.gameName}</h2>
                      <div className="flex flex-wrap items-center justify-start gap-2 text-xs">
                        <span className="text-muted-foreground">Loja <strong className="text-foreground">{alert.store || 'Steam / Nuuvem'}</strong></span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isReached ? 'bg-success/20 text-success border border-success/30' : alert.active ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-secondary text-muted-foreground border border-border'}`}>
                          {isReached ? 'Meta atingida' : alert.active ? 'Monitorando' : 'Pausado'}
                        </span>
                      </div>
                    </div>

                    {/* Preços */}
                    <div className="col-span-2 flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto px-0">
                      <div className="text-center sm:text-right">
                        <div className="text-xs font-semibold text-muted-foreground mb-0.5">Preço Alvo</div>
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.01"
                              value={newTargetPrice}
                              onChange={(e) => setNewTargetPrice(e.target.value)}
                              className="w-20 bg-secondary border border-primary rounded-lg px-2 py-1 text-xs font-bold text-foreground focus:outline-none"
                              autoFocus
                            />
                            <button
                              disabled={isLoadingThis} onClick={() => handleSaveEdit(alert.id)}
                              className="btn-primary text-xs px-2 py-1 rounded-md font-bold"
                            >
                              OK
                            </button>
                            <button
                              onClick={() => setEditingAlertId(null)}
                              className="text-xs text-muted-foreground hover:text-foreground"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="font-bold text-primary font-mono text-sm">
                            R$ {alert.targetPrice.toFixed(2).replace('.', ',')}
                          </div>
                        )}
                      </div>

                      <div className="w-px h-8 bg-border hidden sm:block" />

                      <div className="text-center sm:text-right">
                        <div className="text-xs font-semibold text-muted-foreground mb-0.5">Menor Atual</div>
                        <div className={`font-bold font-mono text-sm ${isReached ? 'text-success' : 'text-foreground'}`}>
                          {alert.currentPrice > 0 ? `R$ ${alert.currentPrice.toFixed(2).replace('.', ',')}` : 'Consultando'}
                        </div>
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="col-span-2 flex sm:flex-col [&>button]:min-w-11 [&>button]:min-h-11 [&>button]:grid [&>button]:place-items-center gap-1 w-full sm:w-auto justify-between sm:justify-center pt-1 sm:pt-0 border-t sm:border-t-0 border-border">
                      <button
                        onClick={() => {
                          setEditingAlertId(alert.id);
                          setNewTargetPrice(alert.targetPrice.toFixed(2));
                        }}
                        className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        title="Ajustar Preço Alvo"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleToggleAlert(alert)}
                        disabled={isLoadingThis}
                        className={`p-2 rounded-lg transition-colors ${alert.active ? 'text-muted-foreground hover:text-warning hover:bg-warning/10' : 'text-primary hover:bg-primary/10'}`}
                        title={alert.active ? "Pausar Alerta" : "Retomar Monitoramento"}
                      >
                        {isLoadingThis ? <Loader2 size={16} className="animate-spin" /> : alert.active ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <button
                        onClick={() => handleDeleteAlert(alert.id)}
                        disabled={isLoadingThis}
                        className="p-2 rounded-lg hover:bg-danger/10 hover:text-danger text-muted-foreground transition-colors"
                        title="Excluir Alerta"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar com Estatísticas Dinâmicas */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-border text-center">
            <h2 className="font-bold text-base mb-1 text-foreground">Importar Wishlist</h2>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              Simule a importação com jogos do catálogo e crie vários alertas de uma vez.
            </p>
            <button
              onClick={onImportSteam}
              className="w-full btn-outline text-xs py-2.5 rounded-xl font-bold"
            >
              Simular importação
            </button>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-border">
            <h2 className="font-bold mb-4 text-xs uppercase tracking-wider text-muted-foreground">
              Métricas dos Seus Alertas
            </h2>
            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Alertas Ativos</span>
                <span className="font-bold font-mono text-foreground">{activeCount} de {alerts.length}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Metas Atingidas</span>
                <span className="font-bold font-mono text-success flex items-center gap-1">
                  <CheckCircle2 size={13} /> {reachedCount}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-border">
                <span className="text-muted-foreground">Economia Prevista</span>
                <span className="font-bold font-mono text-primary text-sm">
                  R$ {estimatedSavings.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
export default WishlistAlertsView;
