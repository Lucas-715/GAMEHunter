'use client';
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function PrivacyPage() {

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar currentView="other" />
      <main className="flex-1 container mx-auto px-4 py-9 md:py-16 max-w-2xl space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black mb-2 tracking-tight">Privacidade e Diretrizes</h1>
          <p className="text-sm text-muted-foreground">Como o GameHunter usa e armazena seus dados.</p>
        </div>

        <div className="border-t pt-6 border-border space-y-7 text-base text-pretty text-muted-foreground leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Dados Coletados</h2>
            <p>
              Usamos o nome de exibição, o e-mail da conta, os jogos salvos e as metas de preço para manter sua lista de desejos e seus alertas.
            </p>
          </section>
          
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Sincronização com Steam</h2>
            <p>
              O importador é uma demonstração com jogos do catálogo. Ele não acessa sua conta Steam.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. Cadastro e compras</h2>
            <p>
              No cadastro, o GameHunter usa bcrypt para gerar um hash da senha. Os pagamentos e as chaves da biblioteca são simulados.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Neste navegador</h2>
            <p>O navegador guarda o carrinho e os pedidos simulados. Os alertas de preço ficam na conta. O XP e os avisos também ficam neste dispositivo, separados por perfil. Limpar os dados do site apaga esse progresso local.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Lojas de Terceiros e Afiliados</h2>
            <p>
              O GameHunter pode conter links que direcionam para lojas oficiais. Os termos de compra, entrega e pagamento são regidos exclusivamente pelas políticas de cada lojista parceiro.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
