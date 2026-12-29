'use client';
import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Mail, Code2, Send, CheckCircle2, Loader2 } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !subject || !message) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setName('');
      setSubject('');
      setMessage('');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar currentView="other" />

      <main className="flex-1 container mx-auto px-4 py-9 md:py-16 max-w-4xl">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 tracking-tight">Fale com o GameHunter</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Sugestões de novas lojas, relatos de discrepância de preços ou dúvidas sobre a plataforma.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="order-last md:order-first space-y-6 md:pr-8">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">Canais Diretos</h2>
              <p className="text-base text-muted-foreground leading-relaxed">
                Encontrou um preço diferente na loja? Inclua o nome do jogo, a loja e o horário da consulta.
              </p>

              <div className="space-y-3 pt-2">
                <a
                  href="mailto:contato@gamehunter.com.br"
                  className="flex items-center gap-2 break-all p-3 rounded-xl bg-secondary/30 border border-border hover:border-primary/40 text-sm font-semibold text-foreground transition-all"
                >
                  <Mail size={18} className="text-primary" />
                  <span>contato@gamehunter.com.br</span>
                </a>

                <a
                  href="https://github.com/Lucas-715/GAMEHunter/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 border border-border hover:border-primary/40 text-sm font-semibold text-foreground transition-all"
                >
                  <Code2 size={18} className="text-primary" />
                  <span>Relatar problema no GitHub</span>
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-border text-sm text-muted-foreground leading-relaxed">
              <strong>Quer sugerir uma loja?</strong> Inclua o link da loja e um exemplo de jogo para comparação.
            </div>
          </div>

          <div className="glass-panel p-5 sm:p-8 rounded-2xl border border-border">
            <h2 className="text-lg font-bold mb-4 text-foreground">Testar formulário</h2>
            <p className="mb-5 text-sm text-muted-foreground">Demonstração do formulário. Nenhuma mensagem será enviada.</p>

            {sent ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 animate-in fade-in">
                <div className="w-14 h-14 bg-success/20 text-success rounded-2xl flex items-center justify-center mb-1">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="font-bold text-base text-foreground">Simulação concluída</h3>
                <p className="text-xs text-muted-foreground max-w-xs">
                  O formulário foi validado neste navegador. Nenhuma mensagem saiu do dispositivo.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="btn-secondary text-sm px-4 min-h-11 font-bold rounded-xl mt-4"
                >
                  Simular outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="Seu" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Seu Nome / Nick</label>
                  <input id="Seu"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-base sm:text-sm text-foreground focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Ex: GhostHunter"
                  />
                </div>
                <div>
                  <label htmlFor="Motivo" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Motivo do Contato</label>
                  <input id="Motivo"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-base sm:text-sm text-foreground focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Ex: Sugestão de Loja / Erro de Preço"
                  />
                </div>
                <div>
                  <label htmlFor="Mensagem" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Mensagem</label>
                  <textarea id="Mensagem"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-secondary/60 border border-border rounded-xl px-4 py-2.5 text-base sm:text-sm text-foreground focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all min-h-[110px]"
                    placeholder="Descreva detalhes ou informe o link da loja..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2  text-xs mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Enviando...
                    </>
                  ) : (
                    <>
                      <Send size={15} /> Simular envio
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
