'use client';
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function AboutPage() {

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar currentView="other" />
      <main className="flex-1 container mx-auto px-4 py-9 md:py-16 max-w-4xl space-y-10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
            Sobre o GameHunter
          </h1>
          <p className="text-muted-foreground text-lg text-pretty">
            Compare o preço de hoje com o histórico do jogo e escolha quando comprar.
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          <div className="grid gap-2 md:grid-cols-[15rem_1fr] md:gap-8 py-6">
            <h2 className="font-bold text-lg text-foreground">Score Hunter (0 a 100)</h2>
            <p className="text-base text-muted-foreground leading-relaxed text-pretty">
              A partir da segunda cotação, comparamos o preço atual com o menor valor registrado pelo GameHunter. Um score de 100 indica o menor preço observado até agora.
            </p>
          </div>

          <div className="grid gap-2 md:grid-cols-[15rem_1fr] md:gap-8 py-6">
            <h2 className="font-bold text-lg text-foreground">Preços por loja</h2>
            <p className="text-base text-muted-foreground leading-relaxed text-pretty">
              O painel mostra cotações da Steam. Abra um jogo para consultar as demais lojas disponíveis. Confira a data da cotação e confirme o preço no site da loja.
            </p>
          </div>

          <div className="grid gap-2 md:grid-cols-[15rem_1fr] md:gap-8 py-6">
            <h2 className="font-bold text-lg text-foreground">Alertas de preço</h2>
            <p className="text-base text-muted-foreground leading-relaxed text-pretty">
              Entre com seu e-mail para criar um alerta de preço. Quando uma atualização encontrar uma oferta dentro da meta, o GameHunter solicita o envio do aviso ao e-mail da conta.
            </p>
          </div>

          <div className="grid gap-2 md:grid-cols-[15rem_1fr] md:gap-8 py-6">
            <h2 className="font-bold text-lg text-foreground">Sincronização com Steam (demo)</h2>
            <p className="text-base text-muted-foreground leading-relaxed text-pretty">
              Teste a criação de alertas em lote com jogos do catálogo. A demonstração não acessa sua lista de desejos da Steam.
            </p>
          </div>
        </div>
        <section className="max-w-2xl">
          <h2 className="text-xl mb-2">Rank de Caçador</h2>
          <p className="text-muted-foreground">Abra o troféu para ver quanto XP vale cada missão. Pesquise jogos, compare ofertas e adicione títulos ao carrinho. A cada 200 XP você sobe um nível. As recompensas valem no carrinho simulado.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
