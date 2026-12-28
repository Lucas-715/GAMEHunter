import { Resend } from 'resend';
import type { StoreOffer } from '../prices/price-aggregator';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function html(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM?.trim());
}

type PriceAlert = {
  id: string;
  updatedAt: Date;
  conditionValue: number;
  user: { email: string };
};

export async function sendPriceAlertEmail(alert: PriceAlert, game: string, offer: StoreOffer) {
  const email = alert.user.email.trim();
  if (!emailConfigured() || !email || email.toLowerCase() === 'demo@gamehunter.com') return false;

  const price = currency.format(offer.price);
  const target = currency.format(alert.conditionValue);
  const link = offer.url.startsWith('https://') ?
    `<p><a href="${html(offer.url)}">Conferir a oferta na loja</a></p>` : '';
  const subject = `GameHunter · ${game} por ${price}`.replace(/[\r\n]/g, ' ');
  const body = `<main style="font:16px/1.5 Arial,sans-serif;max-width:560px;margin:auto">
    <h1 style="font-size:22px">Sua meta de preço foi atingida</h1>
    <p><strong>${html(game)}</strong> está por <strong>${price}</strong> na ${html(offer.name)}.</p>
    <p>Seu preço alvo era ${target}. Confira o valor e a disponibilidade na loja.</p>
    ${link}
    <p>Você recebeu este aviso porque criou um alerta com esta conta. Para acompanhar outra meta, abra Alertas no GameHunter.</p>
    <small>GameHunter em desenvolvimento. As compras no GameHunter são simulações sem transações bancárias reais.</small>
  </main>`;

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM!.trim(), to: [email], subject, html: body,
    }, { idempotencyKey: 'price/' + alert.id + '/' + alert.updatedAt.getTime() });
    return !error && Boolean(data?.id);
  } catch {
    return false;
  }
}
