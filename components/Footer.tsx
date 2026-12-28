'use client';
import React from 'react';
import Link from 'next/link';
import { Heart, Code2 } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-background mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          
          {/* Brand Col */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2 group w-fit">
              <Logo size={36} />
              <span className="text-2xl font-black tracking-tight text-foreground">
                Game<span className="text-primary">Hunter</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Plataforma gamer para rastrear preços, detectar menores valores históricos e receber alertas quando o preço ideal for atingido.
            </p>
            <a href="https://github.com/Lucas-715/GAMEHunter" target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 gap-2 items-center text-sm text-muted-foreground hover:text-primary">
              <Code2 size={18} /> GameHunter no GitHub
            </a>
          </div>

          {/* Links de Plataforma */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Explorar</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Painel de Ofertas</Link></li>
              <li><Link href="/wishlist" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Alertas & Wishlist</Link></li>
              <li><Link href="/about" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Como Funciona o Score</Link></li>
              <li><Link href="/about" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Lojas Monitoradas</Link></li>
            </ul>
          </div>
          
          {/* Suporte */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Suporte</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Fale Conosco</Link></li>
              <li><Link href="/privacy" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Privacidade e Dados</Link></li>
              <li><Link href="/contact" className="inline-flex min-h-9 items-center hover:text-primary transition-colors">Sugerir Nova Loja</Link></li>
            </ul>
          </div>

          {/* Recursos Gamer */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">Recursos</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="text-foreground font-medium">Steam Import</span>
                <span className="px-1.5 py-0.5 rounded text-xs bg-primary/20 text-primary font-bold">DEMO</span>
              </li>
              <li className="text-xs text-muted-foreground">
                Preços da Steam no painel. Consulte as demais lojas em Comparar Lojas.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} GameHunter. Preços sujeitos a alteração pelos lojistas.</p>
          <p className="flex items-center gap-1.5 font-medium">
            Desenvolvido para caçadores de ofertas <Heart size={14} className="text-primary fill-primary" />
          </p>
        </div>
      </div>
    </footer>
  );
};
