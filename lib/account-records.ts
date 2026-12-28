import { prisma } from './prisma';
import { mockGames } from '@/lib/gamesData';

export async function getOrCreateSessionUser(email: string, name?: string | null) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: name || email.split('@')[0],
    },
  });
}

export async function ensureGameExists(gameId: string) {
  const existing = await prisma.game.findUnique({ where: { id: gameId } });
  if (existing) return existing;

  const mock = mockGames.find((g) => g.id === gameId);
  return prisma.game.create({
    data: {
      id: gameId,
      name: mock?.name || `Game #${gameId}`,
      slug: (mock?.name || `game-${gameId}`).toLowerCase().replace(/[^a-z0-9]+/g, '-') + `-${gameId}`,
      coverImageUrl: mock?.coverImageUrl || null,
      publisher: 'Estúdio Oficial',
      category: mock?.tags?.[0] || 'Action',
    },
  });
}
