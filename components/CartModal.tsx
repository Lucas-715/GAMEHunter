'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, ShoppingCart, Trash2, Tag, Copy, Check, CreditCard, QrCode, Key, ExternalLink, ShieldCheck, Sparkles, ArrowRight, PackageCheck } from 'lucide-react';
import styles from './CartModal.module.css';
import { useHunter } from './HunterProvider';
import { useSession } from 'next-auth/react';
import { calculateCartTotals } from '../lib/checkout';

export interface CartItem {
  gameId: string;
  name: string;
  price: number;
  storeName: string;
  coverImageUrl: string;
  platform: string;
}

export interface PurchasedOrder {
  orderId: string;
  date: string;
  items: Array<{
    gameId: string;
    name: string;
    price: number;
    platform: string;
    coverImageUrl: string;
    activationKey: string;
  }>;
  totalPaid: number;
  paymentMethod: 'PIX' | 'CARD';
}

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onRemoveFromCart: (gameId: string) => void;
  onClearCart: () => void;
  initialTab?: 'cart' | 'checkout' | 'library';
}

const VALID_COUPONS: Record<string, number> = {
  'HUNTER10': 10,
  'HUNTER20': 20,
  'HUNTER25': 25,
  'PRIMEIRACOMPRA': 15,
  'GAMER': 10,
};

function generateActivationKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let block = 0; block < 4; block++) {
    if (block > 0) result += '-';
    for (let i = 0; i < 4; i++) {
      const idx = Math.floor(Math.random() * chars.length);
      result += chars[idx];
    }
  }
  return result;
}

type Coupon = { code: string; percent: number } | null;

export function CartModal(props: CartModalProps) {
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon>(null);
  return props.isOpen ? (
    <OrderDialog {...props} appliedCoupon={appliedCoupon} setAppliedCoupon={setAppliedCoupon} />
  ) : null;
}

function readOrders(): PurchasedOrder[] {
  try {
    const saved = JSON.parse(localStorage.getItem('gamehunter_orders') ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function OrderDialog({
  appliedCoupon,
  setAppliedCoupon,
  onClose,
  cart,
  onRemoveFromCart,
  onClearCart,
  initialTab = 'cart',
}: CartModalProps & { appliedCoupon: Coupon; setAppliedCoupon: (coupon: Coupon) => void }) {
  const { feedback } = useHunter();
  const dialog = useRef<HTMLDialogElement>(null);
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<'cart' | 'checkout' | 'library'>(initialTab);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  // Checkout state
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'CARD'>('PIX');
  const [guestEmail, setGuestEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  // Orders / Library state
  const [orders, setOrders] = useState(readOrders);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);

  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const { subtotal, couponDiscount, pixDiscount, finalTotal } = calculateCartTotals(
    cart,
    appliedCoupon?.percent ?? 0,
    paymentMethod === 'PIX' && activeTab === 'checkout',
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    if (VALID_COUPONS[code]) {
      setAppliedCoupon({ code, percent: VALID_COUPONS[code] });
      setCouponInput('');
    } else {
      setCouponError('Cupom inválido. Tente HUNTER10 ou PRIMEIRACOMPRA.');
    }
  };

  const handleCompletePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (processing || cart.length === 0) return;

    setProcessing(true);
    setTimeout(() => {
      const newOrder: PurchasedOrder = {
        orderId: 'GH-' + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        items: cart.map(item => ({
          gameId: item.gameId,
          name: item.name,
          price: item.price,
          platform: item.platform || 'Steam Key Oficial',
          coverImageUrl: item.coverImageUrl,
          activationKey: generateActivationKey(),
        })),
        totalPaid: finalTotal,
        paymentMethod,
      };

      const updatedOrders = [newOrder, ...orders];
      setOrders(updatedOrders);
      localStorage.setItem('gamehunter_orders', JSON.stringify(updatedOrders));
      
      // Revela automaticamente as chaves recém-compradas
      const autoReveal: Record<string, boolean> = { ...revealedKeys };
      newOrder.items.forEach(i => {
        autoReveal[i.activationKey] = true;
      });
      setRevealedKeys(autoReveal);

      onClearCart();
      setAppliedCoupon(null);
      setProcessing(false);
      setActiveTab('library');
    }, 1000);
  };

  const copy = async (value: string, kind: 'key' | 'pix') => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(value);
      if (kind === 'pix') {
        setPixCopied(true);
        setTimeout(() => setPixCopied(false), 2000);
      } else {
        setCopiedKey(value);
        setTimeout(() => setCopiedKey(null), 2000);
      }
    } catch {
      setCopyError(true);
    }
  };

  const totalKeysCount = orders.reduce((acc, o) => acc + o.items.length, 0);

  return (
    <dialog ref={dialog} aria-labelledby="order-title" className={styles.dialog}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          if (!processing) onClose();
        }
      }}
      onCancel={event => { event.preventDefault(); if (!processing) onClose(); }}
      onClick={event => { if (event.target === event.currentTarget && !processing) onClose(); }}>
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id="order-title">
            {activeTab === 'cart' && 'Carrinho de Compras'}
            {activeTab === 'checkout' && 'Checkout & Ativação Digital'}
            {activeTab === 'library' && 'Minhas Keys & Biblioteca'}
          </h2>
          <button aria-label="Fechar" disabled={processing} onClick={onClose}><X size={21} /></button>
          <div className={styles.tabs}>
            <button disabled={processing} aria-pressed={activeTab !== 'library'} onClick={() => setActiveTab('cart')}>
              Carrinho ({cart.length})
            </button>
            <button disabled={processing} aria-pressed={activeTab === 'library'} onClick={() => setActiveTab('library')}>
              Minhas Keys ({totalKeysCount})
            </button>
          </div>
        </header>
        {activeTab === 'cart' && feedback.endsWith('Jogo no carrinho') &&
          <output className={styles.gain}>{feedback}</output>}
        {copyError && <p role="alert" className={styles.warning}>Não foi possível copiar. Verifique a permissão do navegador.</p>}
        <div key={activeTab} className={styles.content}>
          {/* ABA 1: CARRINHO */}
          {activeTab === 'cart' && (
            <div className="space-y-6 animate-in fade-in">
              {cart.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center text-muted-foreground mb-1">
                    <ShoppingCart size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Seu carrinho está vazio</h3>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Adicione jogos pelo painel de ofertas ou comparador para adquirir chaves digitais de ativação imediata.
                  </p>
                  {totalKeysCount > 0 && (
                    <button
                      onClick={() => setActiveTab('library')}
                      className="btn-secondary text-xs px-4 py-2 rounded-xl font-bold mt-2 flex items-center gap-1.5"
                    >
                      <Key size={14} /> Ver Minhas Keys Compradas ({totalKeysCount})
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.gameId} className={styles.line}>
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img src={item.coverImageUrl || '/placeholder.jpg'} alt={item.name} className="w-16 h-12 rounded-lg object-cover border border-border shrink-0" />
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm text-foreground">{item.name}</h4>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                              <span className="text-primary font-semibold flex items-center gap-1">
                                <ShieldCheck size={12} /> {item.platform || 'Chave Steam Oficial'}
                              </span>
                              <span>•</span>
                              <span>Menor cotação via {item.storeName}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-black font-mono text-sm text-foreground">
                            R$ {item.price.toFixed(2).replace('.', ',')}
                          </span>
                          <button
                            onClick={() => onRemoveFromCart(item.gameId)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                            title="Remover do carrinho"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cupom de Desconto */}
                  <div className="p-4 rounded-xl bg-secondary/20 border border-border space-y-2">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="text"
                          aria-label="Cupom de desconto" placeholder="Cupom de desconto"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          className="w-full bg-background border border-border rounded-xl pl-9 pr-4 py-2 text-xs font-mono uppercase text-foreground focus:outline-none focus:border-primary"
                        />
                      </div>
                      <button type="submit" className="btn-secondary px-4 py-2 rounded-xl text-xs font-bold">
                        Aplicar
                      </button>
                    </form>
                    {couponError && <p className="text-[11px] text-danger font-medium">{couponError}</p>}
                    {appliedCoupon && (
                      <div className="flex items-center justify-between text-xs text-success font-bold pt-1">
                        <span className="flex items-center gap-1"><Sparkles size={13} /> Cupom {appliedCoupon.code} ativo (-{appliedCoupon.percent}%)</span>
                        <button onClick={() => setAppliedCoupon(null)} className="text-[11px] text-muted-foreground hover:underline">Remover</button>
                      </div>
                    )}
                  </div>

                  {/* Resumo de Valores */}
                  <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-2 text-xs">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal ({cart.length} {cart.length === 1 ? 'jogo' : 'jogos'})</span>
                      <span className="font-mono">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between text-success font-semibold">
                        <span>Desconto Cupom ({appliedCoupon.code})</span>
                        <span className="font-mono">- R$ {couponDiscount.toFixed(2).replace('.', ',')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-black text-foreground pt-2 border-t border-border">
                      <span>Total</span>
                      <span className="font-mono text-primary">R$ {finalTotal.toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={onClearCart}
                      className="btn-secondary py-3 px-4 rounded-xl text-xs font-bold"
                    >
                      Limpar
                    </button>
                    <button
                      onClick={() => setActiveTab('checkout')}
                      className="flex-1 btn-primary py-3 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                    >
                      Avançar para Pagamento <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ABA 2: CHECKOUT */}
          {activeTab === 'checkout' && (
            <form onSubmit={handleCompletePurchase} className="space-y-5">
              <p className="text-sm text-muted-foreground">Compra simulada. Use apenas dados fictícios.</p>
              {!session?.user && (
                <div>
                  <label htmlFor="order-email" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    E-mail para recebimento da Chave (Modo Visitante)
                  </label>
                  <input id="order-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Forma de Pagamento
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PIX')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${paymentMethod === 'PIX' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary'}`}
                  >
                    <QrCode size={22} />
                    <div>
                      <div className="text-xs font-bold text-foreground">PIX Instantâneo</div>
                      <div className="text-[10px] text-success font-bold">+5% OFF • Liberação na hora</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${paymentMethod === 'CARD' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary'}`}
                  >
                    <CreditCard size={22} />
                    <div>
                      <div className="text-xs font-bold text-foreground">Cartão de Crédito</div>
                      <div className="text-[10px] text-muted-foreground">Até 3x sem juros</div>
                    </div>
                  </button>
                </div>
              </div>

              {paymentMethod === 'PIX' ? (
                <div className="p-4 rounded-xl bg-secondary/30 border border-border flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-28 h-28 bg-white p-2 rounded-xl flex items-center justify-center shrink-0">
                    {/* Simulação visual de QR Code PIX */}
                    <div className="w-full h-full border-4 border-black grid grid-cols-4 grid-rows-4 gap-0.5 p-1 bg-white">
                      <div className="bg-black col-span-2 row-span-2" />
                      <div className="bg-black" />
                      <div className="bg-black" />
                      <div className="bg-black" />
                      <div className="bg-black col-span-2" />
                      <div className="bg-black row-span-2" />
                      <div className="bg-black col-span-2" />
                    </div>
                  </div>
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div className="text-xs font-bold text-foreground">Chave PIX Copia e Cola gerada</div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Após copiar o código ou escanear o QR Code, clique em <strong>Confirmar e Liberar Keys</strong> abaixo para receber suas chaves de ativação instantaneamente.
                    </p>
                    <button
                      type="button"
                      onClick={() => copy('00020126580014BR.GOV.BCB.PIX0136gamehunter-pagamentos-oficial-pix5204000053039865802BR', 'pix')}
                      className="btn-secondary py-1.5 px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5"
                    >
                      {pixCopied ? <><Check size={13} className="text-success" /> Código PIX Copiado!</> : <><Copy size={13} /> Copiar Código PIX</>}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 p-4 rounded-xl bg-secondary/30 border border-border">
                  <div>
                    <label htmlFor="order-card" className="block text-[11px] font-bold text-muted-foreground mb-1">Número do Cartão</label>
                    <input id="order-card" inputMode="numeric"
                      type="text"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="0000 0000 0000 0000"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label htmlFor="order-expiry" className="block text-[11px] font-bold text-muted-foreground mb-1">Validade</label>
                      <input id="order-expiry"
                        type="text"
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/AA"
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="col-span-1">
                      <label htmlFor="order-cvv" className="block text-[11px] font-bold text-muted-foreground mb-1">CVV</label>
                      <input id="order-cvv" inputMode="numeric"
                        type="text"
                        required
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="123"
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor="order-payments" className="block text-[11px] font-bold text-muted-foreground mb-1">Parcelas</label>
                      <select id="order-payments" className="w-full bg-background border border-border rounded-lg px-2 py-2 text-xs text-foreground focus:outline-none focus:border-primary">
                        <option>1x sem juros</option>
                        <option>2x sem juros</option>
                        <option>3x sem juros</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="order-holder" className="block text-[11px] font-bold text-muted-foreground mb-1">Nome Impresso no Cartão</label>
                    <input id="order-holder"
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="NOME COMPLETO"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs uppercase text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              {/* Resumo Final do Checkout */}
              <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-mono">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-success">
                    <span>Cupom ({appliedCoupon.code})</span>
                    <span className="font-mono">- R$ {couponDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                {paymentMethod === 'PIX' && (
                  <div className="flex justify-between text-success">
                    <span>Desconto PIX (5%)</span>
                    <span className="font-mono">- R$ {pixDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-foreground pt-2 border-t border-border">
                  <span>Total a Pagar</span>
                  <span className="font-mono text-primary">R$ {finalTotal.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={processing} onClick={() => setActiveTab('cart')}
                  className="btn-secondary py-3 px-4 rounded-xl text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="flex-1 btn-primary py-3 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  {processing ? 'Gerando Chaves Digitais...' : <><PackageCheck size={17} /> Confirmar e Liberar Keys</>}
                </button>
              </div>
            </form>
          )}

          {/* ABA 3: MINHAS KEYS / BIBLIOTECA */}
          {activeTab === 'library' && (
            <div className="space-y-4 animate-in fade-in">
              {orders.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-16 h-16 bg-secondary/50 rounded-2xl flex items-center justify-center text-muted-foreground mb-1">
                    <Key size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Nenhuma chave adquirida ainda</h3>
                  <p className="text-sm text-muted-foreground">Seus pedidos aparecerão neste navegador após a compra.</p>
                  <button className="btn-primary px-4 rounded-lg" onClick={onClose}>Voltar à loja</button>
                </div>
              ) : (
                orders.map(order => (
                  <article key={order.orderId} className={styles.order}>
                    <header>
                      <h3>Pedido #{order.orderId}</h3>
                      <span>{order.date}</span>
                      <strong>Pago via {order.paymentMethod === 'CARD' ? 'cartão' : 'PIX'} (R$ {order.totalPaid.toFixed(2).replace('.', ',')})</strong>
                    </header>
                    {order.items.map(item => {
                      const key = item.activationKey;
                      const revealed = revealedKeys[key];
                      const gog = /gog/i.test(item.platform);
                      return (
                        <section key={item.gameId} className={styles.item}>
                          <div className={styles.game}>
                            <img src={item.coverImageUrl || '/placeholder.jpg'} alt="" />
                            <div><h4>{item.name}</h4><span>{item.platform}</span></div>
                          </div>
                          <code aria-live="polite">{revealed ? key : '••••-••••-••••-••••'}</code>
                          <div className={styles.tools}>
                            {revealed ? (
                              <button title="Copiar Chave" onClick={() => copy(key, 'key')}>
                                {copiedKey === key ? <><Check size={16} /> Copiada</> : <><Copy size={16} /> Copiar</>}
                              </button>
                            ) : (
                              <button onClick={() => setRevealedKeys(prev => ({ ...prev, [key]: true }))}>
                                <Key size={16} /> Revelar Key
                              </button>
                            )}
                            <a href={gog ? 'https://www.gog.com/redeem' : 'https://store.steampowered.com/account/registerkey'}
                              target="_blank" rel="noopener noreferrer">
                              Ativar na {gog ? 'GOG' : 'Steam'} <ExternalLink size={15} />
                            </a>
                          </div>
                        </section>
                      );
                    })}
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default CartModal;
