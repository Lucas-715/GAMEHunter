'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, ShoppingCart, Trash2, Tag, Copy, Check, CreditCard, Wallet, Key, ShieldCheck, Sparkles, ArrowRight, PackageCheck } from 'lucide-react';
import styles from './CartModal.module.css';
import { DevelopmentNotice } from './DevelopmentNotice';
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

function generateActivationKey() {
  return 'DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase();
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
  const [processing, setProcessing] = useState(false);

  // Orders / Library state
  const [orders, setOrders] = useState(readOrders);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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
        orderId: 'TESTE-' + crypto.randomUUID().slice(0, 8),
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

      // As chaves de demonstração não têm valor comercial.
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

  const copy = async (value: string) => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(value);
      setTimeout(() => setCopiedKey(null), 2000);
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
        <DevelopmentNotice />
        <header className={styles.header}>
          <h2 id="order-title">
            {activeTab === 'cart' && 'Carrinho de Compras'}
            {activeTab === 'checkout' && 'Simular pagamento'}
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
                    Adicione ofertas para simular descontos e pedidos. As chaves são fictícias.
                  </p>
                  {totalKeysCount > 0 && (
                    <button
                      onClick={() => setActiveTab('library')}
                      className="btn-secondary text-xs px-4 py-2 rounded-xl font-bold mt-2 flex items-center gap-1.5"
                    >
                      <Key size={14} /> Ver chaves simuladas ({totalKeysCount})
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
                                <ShieldCheck size={12} /> Chave de demonstração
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
                      Simular pagamento <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ABA 2: CHECKOUT */}
          {activeTab === 'checkout' && (
            <form onSubmit={handleCompletePurchase} className="space-y-5">
              <p className="text-sm text-muted-foreground">Não faça transferências. Nenhum valor será cobrado e as chaves são fictícias.</p>
              {!session?.user && (
                <div>
                  <label htmlFor="order-email" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    E-mail fictício para teste (sem envio)
                  </label>
                  <input id="order-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    autoComplete="off" placeholder="teste@example.invalid"
                    className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              <fieldset>
                <legend className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Forma de pagamento simulada
                </legend>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'PIX'}
                    onClick={() => setPaymentMethod('PIX')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${paymentMethod === 'PIX' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary'}`}
                  >
                    <Wallet size={22} />
                    <div>
                      <div className="text-xs font-bold text-foreground">PIX simulado</div>
                      <div className="text-xs text-success font-bold">Desconto de 5% na simulação</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'CARD'}
                    onClick={() => setPaymentMethod('CARD')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${paymentMethod === 'CARD' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary'}`}
                  >
                    <CreditCard size={22} />
                    <div>
                      <div className="text-xs font-bold text-foreground">Cartão simulado</div>
                      <div className="text-xs text-muted-foreground">Sem dados bancários</div>
                    </div>
                  </button>
                </div>
              </fieldset>

              <p className="rounded-xl bg-secondary/40 p-4 text-sm" data-cy="simulation">
                {paymentMethod === 'PIX'
                  ? 'O GameHunter não gera chave PIX, código de pagamento ou QR Code. Confira o desconto no total simulado.'
                  : 'O cartão de teste é fictício. Você não precisa informar número, validade ou código de segurança.'}
              </p>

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
                  <span>Total simulado</span>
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
                  {processing ? 'Simulando pedido…' : <><PackageCheck size={17} /> Concluir simulação</>}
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
                  <h3 className="text-lg font-bold text-foreground">Nenhum pedido simulado</h3>
                  <p className="text-sm text-muted-foreground">As simulações ficam salvas apenas neste navegador.</p>
                  <button className="btn-primary px-4 rounded-lg" onClick={onClose}>Voltar à loja</button>
                </div>
              ) : (
                orders.map(order => (
                  <article key={order.orderId} className={styles.order}>
                    <header>
                      <h3>Pedido #{order.orderId}</h3>
                      <span>{order.date}</span>
                      <strong>Simulação via {order.paymentMethod === 'CARD' ? 'cartão' : 'PIX'} (R$ {order.totalPaid.toFixed(2).replace('.', ',')})</strong>
                    </header>
                    {order.items.map(item => {
                      const key = item.activationKey;
                      const revealed = revealedKeys[key];
                      return (
                        <section key={item.gameId} className={styles.item}>
                          <div className={styles.game}>
                            <img src={item.coverImageUrl || '/placeholder.jpg'} alt="" />
                            <div><h4>{item.name}</h4><span>Chave de demonstração</span></div>
                          </div>
                          <code aria-live="polite">{revealed ? key : '••••-••••-••••-••••'}</code>
                          <div className={styles.tools}>
                            {revealed ? (
                              <button title="Copiar Chave" onClick={() => copy(key)}>
                                {copiedKey === key ? <><Check size={16} /> Copiada</> : <><Copy size={16} /> Copiar</>}
                              </button>
                            ) : (
                              <button onClick={() => setRevealedKeys(prev => ({ ...prev, [key]: true }))}>
                                <Key size={16} /> Revelar Key
                              </button>
                            )}
                            <span className="text-sm text-muted-foreground">Chave fictícia, sem ativação.</span>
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
