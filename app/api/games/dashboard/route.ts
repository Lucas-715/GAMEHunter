import { NextResponse } from 'next/server';
import { searchEngine } from '@/lib/search-engine';
import { rawg } from '@/lib/rawg';
import { mockGames } from '@/lib/gamesData';
import { reference } from '@/lib/prices/panel';

export const dynamic = 'force-dynamic';

export async function GET() {
  // A busca popular e o painel compartilham o mesmo lote de preços e o mesmo prazo.
  const { games } = await searchEngine.searchGames('popular').catch(() => ({ games: mockGames.map(reference) }));
  if (process.env.RAWG_API_KEY) {
    await Promise.all(games.slice(0, 4).map(async game => {
      const extra = await rawg.searchGame(game.name).catch(() => null);
      if (!extra) return;
      game.coverImageUrl = extra.background_image || game.coverImageUrl;
      game.bannerImage = extra.background_image || game.bannerImage;
      game.tags = [...new Set([...game.tags, ...extra.genres.map((genre: { name: string }) => genre.name)])];
    }));
  }
  return NextResponse.json({
    featured: games.slice(0, 4), opportunities: games.slice(0, 10), games,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
