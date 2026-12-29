import { NextResponse } from 'next/server';
import { catalogId } from '@/lib/prices/validation';
import { prisma } from '@/lib/prisma';
import { priceAggregator, type StoreOffer } from '@/lib/prices/price-aggregator';
import { sendPriceAlertEmail } from '@/lib/email/resend';

export const maxDuration = 60;

async function notifyOwners(game: { id: string; name: string }, offer: StoreOffer) {
  const due = await prisma.alert.findMany({
    where: {
      gameId: game.id, status: 'ACTIVE', type: 'TARGET_PRICE',
      notificationChannel: 'EMAIL', conditionValue: { gte: offer.price },
    },
    select: { id: true, updatedAt: true, conditionValue: true, user: { select: { email: true } } },
  });

  let accepted = 0;
  for (const alert of due) {
    if (!await sendPriceAlertEmail(alert, game.name, offer)) continue;
    // Uma edição ou pausa durante o envio não deve ser sobrescrita.
    await prisma.alert.updateMany({
      where: { id: alert.id, status: 'ACTIVE', updatedAt: alert.updatedAt },
      data: { status: 'TRIGGERED' },
    });
    accepted++;
  }
  return { accepted, pending: due.length - accepted };
}

async function savePrices(gameId: string, aggregation: StoreOffer[]) {
  let newLowestPrice = Infinity;
  let lowestPriceOffer = null;

  // A lista de alertas exibe a oferta mais barata da coleta mais recente.
  const collectionDate = new Date();
  for (const offer of aggregation) {
    if (offer.price < newLowestPrice) {
      newLowestPrice = offer.price;
      lowestPriceOffer = offer;
    }

    const store = await prisma.store.upsert({
      where: { name: offer.name },
      update: {}, // Already exists, do nothing
      create: {
        name: offer.name,
        type: offer.isOfficial ? 'OFFICIAL' : 'RESELLER',
        integrationStatus: 'ACTIVE',
      },
    });

    await prisma.priceHistory.create({
      data: {
        collectionDate,
        price: offer.price,
        currency: 'BRL',
        region: 'BR',
        link: offer.url,
        gameId,
        storeId: store.id,
      },
    });
  }
  return lowestPriceOffer;
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.warn("CRON_SECRET is not configured in the environment variables.");
      return NextResponse.json(
        { error: 'CRON_SECRET not configured' },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const gamesBatch = await prisma.game.findMany({
      take: 10,
      orderBy: {
        updatedAt: 'asc',
      },
    });

    if (gamesBatch.length === 0) {
      return NextResponse.json({ message: 'No games to update' }, { status: 200 });
    }

    const email = { accepted: 0, pending: 0 };
    let updatedCount = 0;
    const errors = [];

    for (const game of gamesBatch) {
      try {
        const aggregation = await priceAggregator.getGamePrices({
          name: game.name,
          steamAppId: game.steamAppId ?? catalogId(game.id),
        });

        const lowestPriceOffer = await savePrices(game.id, aggregation);
        if (lowestPriceOffer) {
          const result = await notifyOwners(game, lowestPriceOffer);
          email.accepted += result.accepted;
          email.pending += result.pending;
        }

        // Uma atualização vazia não avança @updatedAt. Mova o jogo para
        // o fim da fila mesmo quando a consulta não devolver ofertas.
        await prisma.game.update({
          where: { id: game.id },
          data: { updatedAt: new Date() }
        });

        updatedCount++;
      } catch (err) {
        console.error(`Failed to update game ${game.id} (${game.name}):`, err);
        errors.push({ gameId: game.id, error: 'Falha na atualização' });
      }
    }

    return NextResponse.json({
      message: 'Batch processing complete',
      processed: gamesBatch.length,
      successes: updatedCount,
      email,
      failures: errors.length,
      errors
    }, { status: 200 });

  } catch (error) {
    console.error("Cron Update Prices Error:", error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
