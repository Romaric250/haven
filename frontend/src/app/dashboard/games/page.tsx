'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Gamepad2, Trophy, ChevronRight, Loader2, Wind, Puzzle, X } from 'lucide-react';
import { gameApi, Game, GameProgress } from '@/lib/api';

const GAME_ICONS: Record<string, React.ElementType> = {
  board: Gamepad2,
  breathing: Wind,
  puzzle: Puzzle,
};

const GAME_GRADIENTS: Record<string, string> = {
  board: 'from-primary-500 to-secondary-600',
  breathing: 'from-cyan-500 to-blue-600',
  puzzle: 'from-violet-500 to-purple-600',
};

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [progress, setProgress] = useState<GameProgress[]>([]);
  const [leaderboard, setLeaderboard] = useState<{ rank: number; tokens: number; anonymousId: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setLeaderboardOpen(false); };
    if (leaderboardOpen) {
      window.addEventListener('keydown', onEsc);
      return () => window.removeEventListener('keydown', onEsc);
    }
  }, [leaderboardOpen]);

  useEffect(() => {
    Promise.all([
      gameApi.getGames(),
      gameApi.getProgress().catch(() => ({ success: true, data: [] })),
      gameApi.getLeaderboard().catch(() => ({ success: true, data: [] })),
    ]).then(([gamesRes, progressRes, leaderRes]) => {
      if (gamesRes.success) setGames(gamesRes.data);
      if (progressRes.success) setProgress(progressRes.data);
      if (leaderRes.success) setLeaderboard(leaderRes.data);
      setLoading(false);
    });
  }, []);

  const getProgressForGame = (gameId: string) =>
    progress.find((p) => p.gameId === gameId);

  const getGameHref = (game: Game) => {
    if (game.gameType === 'board') return '/dashboard/games/board';
    if (game.gameType === 'breathing') return '/dashboard/games/breathing';
    if (game.gameType === 'puzzle') return '/dashboard/games/puzzle';
    return '#';
  };

  const isPlayable = (game: Game) =>
    ['board', 'breathing', 'puzzle'].includes(game.gameType);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div>
        {/* Games */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Gamepad2 className="w-8 h-8 text-primary-600" />
                Calming Games
              </h1>
              <p className="text-gray-600 mt-1">
                Relax with wellness mini-games and earn tokens for your progress.
              </p>
            </div>
            <button
              onClick={() => setLeaderboardOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-medium border border-amber-200 transition-colors"
            >
              <Trophy className="w-5 h-5" />
              View Leaderboard
            </button>
          </div>

          {/* Games grid - cards */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {games.map((game, i) => {
              const prog = getProgressForGame(game.id);
              const Icon = GAME_ICONS[game.gameType] || Gamepad2;
              const gradient = GAME_GRADIENTS[game.gameType] || 'from-primary-500 to-secondary-600';
              const href = getGameHref(game);
              const playable = isPlayable(game);

              return (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-200 flex flex-col"
                >
                  <div className={`h-36 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                    <Icon className="w-16 h-16 text-white/90" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h2 className="font-semibold text-gray-900 text-lg">{game.title}</h2>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2 flex-1">{game.description}</p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                      <span>{game.duration} min</span>
                      <span className="text-primary-600 font-medium">+{game.tokenReward} tokens</span>
                      {prog && (
                        <span className="text-emerald-600 font-medium">Played {prog.timesPlayed}×</span>
                      )}
                    </div>
                    {playable ? (
                      <Link
                        href={href}
                        className="mt-4 inline-flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-xl transition-colors w-full"
                      >
                        Play
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <span className="mt-4 inline-flex items-center justify-center gap-2 bg-gray-100 text-gray-500 font-medium py-3 px-4 rounded-xl cursor-not-allowed">
                        Coming soon
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Leaderboard modal - shown on all screen sizes when View Leaderboard is clicked */}
      {leaderboardOpen && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
            onClick={() => setLeaderboardOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md sm:max-w-lg lg:max-w-xl xl:max-w-2xl max-h-[85vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  Token Leaderboard
                </h2>
                <button
                  onClick={() => setLeaderboardOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto max-h-[60vh]">
                <p className="text-xs text-gray-500 mb-4">Top players by tokens earned. All names are anonymous.</p>
                {leaderboard.length === 0 ? (
                  <p className="text-sm text-gray-500 py-6 text-center">No entries yet. Play games and claim tokens to appear on the leaderboard.</p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((entry) => (
                      <div
                        key={entry.rank}
                        className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-gray-50"
                      >
                        <span className="font-medium text-gray-700">
                          #{entry.rank} {entry.anonymousId}
                        </span>
                        <span className="text-primary-600 font-semibold">{entry.tokens} tokens</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>,
          document.body
        )}
    </div>
  );
}
