import { setTimeout as wait } from 'node:timers/promises';

const secret = process.env.CRON_SECRET;
const watch = process.argv.includes('--watch');
if (!secret) throw new Error('Defina CRON_SECRET no ambiente local do servidor e deste comando.');

async function checkAlerts() {
  const response = await fetch('http://127.0.0.1:3000/api/cron/update-prices', {
    headers: { authorization: 'Bearer ' + secret },
    redirect: 'error',
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const { successes, failures, email } = await response.json();
  console.log(new Date().toISOString(), {
    jogosAtualizados: successes ?? 0, falhas: failures ?? 0,
    emailsAceitos: email?.accepted ?? 0, emailsPendentes: email?.pending ?? 0,
  });
  if (failures && !watch) process.exitCode = 1;
}

// Intervalo contado após a resposta para evitar lotes simultâneos.
do {
  try {
    await checkAlerts();
  } catch (error) {
    console.error('Coleta local interrompida.', error.message);
    if (!watch) process.exitCode = 1;
  }
  if (watch) await wait(2 * 60 * 60 * 1000);
} while (watch);
