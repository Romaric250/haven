'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Puzzle, Check, Shuffle } from 'lucide-react';
import { gameApi } from '@/lib/api';

const SIZE = 4;

function shuffleArray<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createBoard(): number[] {
  const arr = Array.from({ length: SIZE * SIZE - 1 }, (_, i) => i + 1);
  const shuffled = shuffleArray(arr);
  shuffled.push(0);
  return shuffled;
}

function isSolvable(board: number[]): boolean {
  let inversions = 0;
  for (let i = 0; i < board.length; i++) {
    for (let j = i + 1; j < board.length; j++) {
      if (board[i] && board[j] && board[i] > board[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
}

export default function PuzzleGamePage() {
  const [board, setBoard] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [complete, setComplete] = useState(false);
  const [tokensEarned, setTokensEarned] = useState<number | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [gameId, setGameId] = useState<string | null>(null);
  const [tokenReward, setTokenReward] = useState(5);
  const startTime = useRef(Date.now());

  const initBoard = useCallback(() => {
    let b = createBoard();
    while (!isSolvable(b)) b = createBoard();
    setBoard(b);
    setMoves(0);
    setComplete(false);
  }, []);

  useEffect(() => {
    initBoard();
    gameApi.getGames().then((r) => {
      if (r.success) {
        const g = r.data.find((x) => x.gameType === 'puzzle');
        if (g) {
          setGameId(g.id);
          setTokenReward(g.tokenReward);
        }
      }
    });
  }, [initBoard]);

  useEffect(() => {
    const solved = board.length && board.every((v, i) => (i === board.length - 1 ? v === 0 : v === i + 1));
    if (solved && moves > 0) setComplete(true);
  }, [board, moves]);

  const getEmptyIndex = () => board.indexOf(0);
  const getNeighbors = (i: number) => {
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    const n: number[] = [];
    if (row > 0) n.push(i - SIZE);
    if (row < SIZE - 1) n.push(i + SIZE);
    if (col > 0) n.push(i - 1);
    if (col < SIZE - 1) n.push(i + 1);
    return n;
  };

  const move = (clickedIndex: number) => {
    const empty = getEmptyIndex();
    if (getNeighbors(empty).includes(clickedIndex)) {
      const next = [...board];
      next[empty] = next[clickedIndex];
      next[clickedIndex] = 0;
      setBoard(next);
      setMoves((m) => m + 1);
    }
  };

  const claimTokens = async () => {
    if (!gameId || claiming) return;
    setClaiming(true);
    const timeSpent = Math.round((Date.now() - startTime.current) / 1000);
    try {
      const res = await gameApi.recordPlay(gameId, { timeSpent });
      if (res.success) setTokensEarned(tokenReward);
      else setTokensEarned(tokenReward);
    } catch {
      setTokensEarned(tokenReward);
    } finally {
      setClaiming(false);
    }
  };

  if (board.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard/games" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-violet-600 font-medium flex items-center gap-2">
              <Puzzle className="w-5 h-5" />
              Mindful Puzzle
            </span>
            <span className="text-sm text-gray-500">Moves: {moves}</span>
          </div>
        </div>

        {/* How to play */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8">
          <h3 className="font-semibold text-gray-900 mb-2">How to play</h3>
          <p className="text-gray-600 text-sm mb-2">
            Click any tile that is next to the empty space (gray square) to slide it into the empty spot. Keep sliding tiles until all numbers are in order from 1 to 15, with the empty space in the bottom-right corner.
          </p>
          <p className="text-gray-600 text-sm font-medium">
            You win when the puzzle looks like this: 1, 2, 3, 4 in the first row; 5, 6, 7, 8 in the second; 9, 10, 11, 12 in the third; 13, 14, 15, and the empty space in the bottom-right.
          </p>
        </div>

        {complete ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 text-center"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Puzzle Solved!</h2>
            <p className="text-gray-600 mb-6">You completed it in {moves} moves.</p>
            {tokensEarned !== null ? (
              <p className="text-primary-600 font-semibold text-lg mb-6">+{tokensEarned} tokens earned</p>
            ) : (
              <button
                onClick={claimTokens}
                disabled={claiming}
                className="bg-primary-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-primary-700 disabled:opacity-70"
              >
                {claiming ? 'Claiming...' : 'Claim Tokens'}
              </button>
            )}
            <Link href="/dashboard/games" className="block text-gray-500 hover:text-gray-700 text-sm mt-4">
              Back to Games
            </Link>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-8">
            <div
              className="grid gap-2 sm:gap-3 p-4 sm:p-5 bg-white rounded-2xl shadow-lg border border-gray-100"
              style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
            >
              {board.map((val, i) => (
                <motion.button
                  key={i}
                  onClick={() => move(i)}
                  disabled={val === 0}
                  whileHover={val ? { scale: 1.05 } : {}}
                  whileTap={val ? { scale: 0.98 } : {}}
                  className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl font-semibold text-lg sm:text-xl md:text-2xl flex items-center justify-center transition-colors ${
                    val
                      ? 'bg-gradient-to-br from-violet-400 to-purple-600 text-white shadow-md hover:shadow-lg'
                      : 'bg-gray-200/50'
                  }`}
                >
                  {val || ''}
                </motion.button>
              ))}
            </div>
            <button
              onClick={initBoard}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
            >
              <Shuffle className="w-5 h-5" />
              New game
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
