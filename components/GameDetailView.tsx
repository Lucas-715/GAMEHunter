'use client';
import React, { useEffect, useState } from 'react';
import { GameItem, WishlistAlert } from '../lib/types';
import { ArrowLeft, Star, ExternalLink, ThumbsUp, ThumbsDown, Zap, Tag, Clock, ShieldCheck, Heart, Loader2, Check, ShoppingCart } from 'lucide-react';
import { useHunter } from './HunterProvider';
import { useSession } from 'next-auth/react';
import AuthModal from './AuthModal';
import { NewAlertModal } from './NewAlertModal';

interface GameDetailViewProps {
  game: GameItem;
  onBack: () => void;
  onAlertCreated?: (alert: WishlistAlert) => void;
  onAddToCart?: (game: GameItem, storeName?: string, price?: number) => void;
}

export function GameDetailView(props: GameDetailViewProps) {
  const { data, status } = useSession();
  const account = data?.user?.email;
  return <GameDetails key={JSON.stringify([props.game.id, account])} {...props}
    signedIn={!!account} checking={status === 'loading'} />;
}

function readLocal(key: string) {
  return typeof window === 'undefined' ? null : localStorage.getItem(key);
}

const GameDetails: React.FC<GameDetailViewProps & { signedIn: boolean; checking: boolean }> = ({ game, onBack, onAddToCart, onAlertCreated, signedIn, checking }) => {
  const [activeTab, setActiveTab] = useState<'prices' | 'history'>('prices');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isNewAlertModalOpen, setIsNewAlertModalOpen] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState<boolean | null>(() =>
    signedIn ? null : readLocal('gamehunter_wish_' + game.id) === 'true');
  const [wishlistError, setWishlistError] = useState(false);
  useEffect(() => {
    if (!signedIn || isWishlisted !== null) return;
    const controller = new AbortController();
    fetch('/api/wishlist', { signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error();
        const { wishlists } = await res.json();
        if (!controller.signal.aborted) {
          const saved = wishlists.some((item: { gameId: string }) => item.gameId === game.id);
          setIsWishlisted(prev => prev ?? saved);
        }
      })
      .catch(() => { if (!controller.signal.aborted) setWishlistError(true); });
    return () => controller.abort();
  }, [game.id, signedIn, isWishlisted]);
  
  // Feedback da comunidade (Likes/Dislikes/Favorito)
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(() => {
    const vote = readLocal('gamehunter_vote_' + game.id);
    return vote === 'up' || vote === 'down' ? vote : null;
  });
  const [likesCount, setLikesCount] = useState(142);
  const [dislikesCount, setDislikesCount] = useState(6);
  const [isFavorited, setIsFavorited] = useState(() => readLocal('gamehunter_fav_' + game.id) === 'true');


  
  const { earn } = useHunter();
  const currentScore = game.opportunityScore || 0;
  useEffect(() => {
    if (currentScore >= 80 && game.priceSource !== 'reference') earn('inspect', game.id, 'Oferta analisada');
  }, [currentScore, game.id, game.priceSource, earn]);
  const isHistoricalLow = currentScore === 100 && game.priceHistory.length > 1;
  const reference = game.priceSource === 'reference';

  const handleVote = (type: 'up' | 'down') => {
    if (userVote === type) {
      // Desfaz voto
      setUserVote(null);
      localStorage.removeItem(`gamehunter_vote_${game.id}`);
      if (type === 'up') setLikesCount(c => c - 1);
      if (type === 'down') setDislikesCount(c => c - 1);
    } else {
      // Aplica novo voto
      if (userVote === 'up') setLikesCount(c => c - 1);
      if (userVote === 'down') setDislikesCount(c => c - 1);

      setUserVote(type);
      localStorage.setItem(`gamehunter_vote_${game.id}`, type);
      if (type === 'up') setLikesCount(c => c + 1);
      if (type === 'down') setDislikesCount(c => c + 1);
    }
  };

  const handleToggleFavorite = () => {
    const next = !isFavorited;
    setIsFavorited(next);
    localStorage.setItem(`gamehunter_fav_${game.id}`, String(next));
  };

  const handleToggleWishlist = async () => {
    if (!signedIn) {
      // Se não logado, salva localmente
      const next = !isWishlisted;
      setIsWishlisted(next);
      localStorage.setItem(`gamehunter_wish_${game.id}`, String(next));
      return;
    }
    
    setWishlistLoading(true);
    setWishlistError(false);
    try {
      const res = isWishlisted
        ? await fetch('/api/wishlist?gameId=' + encodeURIComponent(game.id), { method: 'DELETE' })
        : await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gameId: game.id }),
          });
      if (!res.ok) throw new Error();
      setIsWishlisted(!isWishlisted);
    } catch {
      setWishlistError(true);
    } finally {
      setWishlistLoading(false);
    }
  };

  const bestPrice = game.stores?.[0]?.price || 0;
  const historicPrice = game.allTimeLow?.price ?? bestPrice;

  return (
    <div className="flex flex-col gap-4 md:gap-8 pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground transition-colors self-start w-fit group text-sm font-semibold"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span>Voltar</span>
      </button>

      {/* Hero Section */}
      <div className="relative w-full md:h-[45vh] md:min-h-[320px] rounded-xl md:rounded-3xl overflow-hidden border border-border">
        <img
          src={game.bannerImage || game.coverImageUrl}
          alt={game.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        
        <div className="relative md:absolute bottom-0 left-0 right-0 p-4 pt-20 md:p-8 flex flex-col md:flex-row gap-6 md:items-end">
          <img 
            src={game.coverImageUrl} 
            alt={`${game.name} cover`} 
            className="w-32 md:w-44 rounded-2xl shadow-2xl border-2 border-border hidden md:block z-10 hover:scale-105 transition-transform object-cover"
          />
          <div className="flex-1 z-10 min-w-0">
            <div className="hidden md:flex flex-wrap gap-2 mb-3">
              {game.tags?.slice(0, 4).map(tag => (
                <span key={tag} className="px-3 py-1 bg-secondary/80 border border-border rounded-lg text-xs font-semibold text-muted-foreground backdrop-blur-sm">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-2xl md:text-5xl font-black tracking-tight mb-4 text-foreground break-words">{game.name}</h1>
            
            <div className="flex flex-wrap items-center gap-4">
              {/* Dynamic Score Badge */}
              {currentScore > 0 && <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${
                currentScore >= 80 ? 'bg-success/10 border-success/30 text-success' : 
                currentScore >= 50 ? 'bg-warning/10 border-warning/30 text-warning' : 
                'bg-secondary/40 border-border text-muted-foreground'
              }`}>
                <Zap size={18} />
                <span className="font-black text-base">{currentScore} SCORE</span>
                {isHistoricalLow && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                    <span className="text-[11px] uppercase tracking-wider font-bold">Mínimo Histórico</span>
                  </>
                )}
              </div>}

              {/* Botões de Voto & Favorito */}
              <div className="flex items-center gap-2 bg-secondary/40 p-1 rounded-xl border border-border">
                <button 
                  onClick={() => handleVote('up')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${userVote === 'up' ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                  title="Recomendar preço"
                >
                  <ThumbsUp size={15} /> {likesCount}
                </button>
                <button 
                  onClick={() => handleVote('down')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${userVote === 'down' ? 'bg-danger/20 text-danger' : 'text-muted-foreground hover:text-foreground'}`}
                  title="Ainda não vale a pena"
                >
                  <ThumbsDown size={15} /> {dislikesCount}
                </button>
                <div className="w-px h-5 bg-border" />
                <button 
                  onClick={handleToggleFavorite}
                  className={`p-1.5 rounded-lg transition-all ${isFavorited ? 'text-yellow-400 bg-yellow-400/10' : 'text-muted-foreground hover:text-foreground'}`}
                  title={isFavorited ? "Remover dos Favoritos" : "Favoritar Jogo"}
                >
                  <Star size={17} className={isFavorited ? "fill-yellow-400" : ""} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Comparador e Histórico */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 border-b border-border">
            <button 
              className={`flex-1 md:flex-none px-1 md:px-5 min-h-12 font-bold text-xs md:text-sm transition-colors relative ${activeTab === 'prices' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setActiveTab('prices')}
            >
              Lojas & Cotações ({game.stores?.length || 0})
              {activeTab === 'prices' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
            <button 
              className={`flex-1 md:flex-none px-1 md:px-5 min-h-12 font-bold text-xs md:text-sm transition-colors relative ${activeTab === 'history' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setActiveTab('history')}
            >
              Histórico de Preços
              {activeTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          </div>

          {activeTab === 'prices' && (
            <div className="space-y-3.5 animate-in fade-in">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground px-4 py-2 bg-secondary/30 rounded-xl">
                <span>{reference ? 'Referência do catálogo · sem confirmação' : game.priceSource === 'saved' ? 'Última cotação salva' : 'Lojas consultadas'}</span>
                <span>Preço em R$</span>
              </div>
              
              <div className="flex flex-col gap-3">
                {game.stores?.map((store, idx) => {
                  const isBest = idx === 0;
                  return (
                    <div 
                      key={store.id || idx} 
                      className={`flex flex-col sm:flex-row gap-3 sm:items-center justify-between p-4 rounded-2xl glass-panel transition-all hover:border-primary/50 border ${isBest ? 'border-primary/40 shadow-[0_0_20px_rgba(34,197,94,0.1)] relative overflow-hidden' : 'border-border'}`}
                    >
                      {isBest && (
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />
                      )}
                      
                      <div className="flex items-center gap-2 md:gap-4">
                        <div className="w-11 h-11 rounded-xl bg-secondary/60 hidden md:flex items-center justify-center border border-border">
                          <Tag size={20} className={isBest ? 'text-primary' : 'text-muted-foreground'} />
                        </div>
                        <div>
                          <div className="font-bold text-base flex items-center gap-2 text-foreground">
                            {store.name}
                            {store.isOfficial && (
                              <span title="Chave Oficial Autorizada pela Publisher" className="flex items-center text-xs text-primary">
                                <ShieldCheck size={16} />
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {store.isOfficial ? 'Chave Direta / Oficial' : 'Revendedor Verificado'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                        <div className="text-left sm:text-right w-full sm:w-auto">
                          <div className={`font-bold tabular-nums text-xl ${isBest ? 'text-success' : 'text-foreground'}`}>
                            R$ {store.price.toFixed(2).replace('.', ',')}
                          </div>
                          {isBest && !reference && (
                            <span className="text-xs font-semibold text-primary">Menor Preço</span>
                          )}
                        </div>
                        {onAddToCart && !reference && (
                          <button
                            onClick={() => onAddToCart(game, store.name, store.price)}
                            className={`btn-sm min-h-11 py-2 px-2 sm:px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${isBest ? 'btn-primary shadow-lg shadow-primary/20' : 'btn-secondary'}`}
                            title="Comprar Key diretamente no GameHunter"
                          >
                            <ShoppingCart size={14} /> Comprar Key
                          </button>
                        )}
                        <a 
                          href={store.url || `https://store.steampowered.com/search/?term=${encodeURIComponent(game.name)}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn-sm min-h-11 py-2 px-2 sm:px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-border bg-secondary/40 hover:bg-secondary text-foreground transition-colors"
                          onClick={() => earn('store', game.id + '/' + store.id, 'Oferta em ' + store.name)}
                          title={`Visitar oferta em ${store.name}`}
                        >
                          Ir à Loja <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <section className="space-y-4">
              <h3>Últimas cotações registradas</h3>
              {!game.priceHistory.length && <p>Ainda não há cotações confirmadas para este jogo.</p>}
              <ol className="divide-y divide-border">
                {[...game.priceHistory].reverse().slice(0, 10).map((record, i) => (
                  <li className="flex justify-between py-3 text-sm" key={record.date + i}>
                    <time dateTime={record.date}>{new Date(record.date).toLocaleString('pt-BR')}</time>
                    <strong>R$ {record.price.toFixed(2).replace('.', ',')}</strong>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* Right Col: Painel de Ações e Resumo */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-border space-y-5">
            <h3 className="font-bold text-base border-b border-border pb-3 text-foreground">Resumo do Negócio</h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2"><Tag size={15} /> {reference ? 'Referência' : 'Menor preço listado'}</span>
                <span className="font-bold text-success font-mono text-base">R$ {bestPrice.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2"><Clock size={15} /> Mínimo registrado</span>
                <span className="font-semibold font-mono text-foreground">{reference ? '—' : 'R$ ' + historicPrice.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2"><ShieldCheck size={15} /> Loja Líder</span>
                <span className="font-semibold text-foreground">{game.stores?.[0]?.name || 'Steam'}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {onAddToCart && !reference && (
                <button 
                  className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 text-xs"
                  onClick={() => onAddToCart(game, game.stores?.[0]?.name || 'Steam', bestPrice)}
                >
                  <ShoppingCart size={16} />
                  Comprar Key Agora (R$ {bestPrice.toFixed(2).replace('.', ',')})
                </button>
              )}

              <button 
                className="w-full btn-secondary py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs border border-primary/30 text-primary hover:bg-primary/10"
                onClick={() => setIsNewAlertModalOpen(true)}
              >
                <Star size={16} />
                Definir Alerta de Preço
              </button>

              <button 
                className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs border transition-all ${isWishlisted ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border bg-secondary/50 text-foreground hover:bg-secondary'}`}
                onClick={handleToggleWishlist}
                disabled={checking || wishlistLoading || isWishlisted === null}
                aria-pressed={isWishlisted ?? undefined}
              >
                {checking || wishlistLoading || (isWishlisted === null && !wishlistError) ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : isWishlisted === null ? 'Lista indisponível' : isWishlisted ? (
                  <>
                    <Check size={16} /> Salvo na Wishlist
                  </>
                ) : (
                  <>
                    <Heart size={16} /> Adicionar à Wishlist
                  </>
                )}
              </button>
              {wishlistError && <p role="alert">Não foi possível sincronizar a lista. Recarregue a página.</p>}
            </div>
          </div>
        </div>

      </div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      {isNewAlertModalOpen && <NewAlertModal
        isOpen
        onClose={() => setIsNewAlertModalOpen(false)} 
        initialGame={game}
        onAlertCreated={alert => {
          if (signedIn) {
            setIsWishlisted(true);
            setWishlistError(false);
          }
          onAlertCreated?.(alert);
        }}
      />}
    </div>
  );
};
export default GameDetailView;
