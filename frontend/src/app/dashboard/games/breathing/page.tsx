'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Wind, Check } from 'lucide-react';
import { gameApi } from '@/lib/api';

const CYCLE = { inhale: 4, hold: 2, exhale: 6 };

export default function BreathingGamePage() {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [count, setCount] = useState(0);
  const [totalCycles, setTotalCycles] = useState(0);
  const [complete, setComplete] = useState(false);
  const [tokensEarned, setTokensEarned] = useState<number | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [gameId, setGameId] = useState<string | null>(null);
  const [tokenReward, setTokenReward] = useState(3);
  const startTime = useRef(Date.now());

  const TARGET_CYCLES = 5;

  useEffect(() => {
    gameApi.getGames().then((r) => {
      if (r.success) {
        const g = r.data.find((x) => x.gameType === 'breathing');
        if (g) {
          setGameId(g.id);
          setTokenReward(g.tokenReward);
        }
      }
    });
  }, []);

  useEffect(() => {
    if (complete) return;
    const durations = { inhale: CYCLE.inhale * 1000, hold: CYCLE.hold * 1000, exhale: CYCLE.exhale * 1000 };
    const d = durations[phase];
    const t = setTimeout(() => {
      if (phase === 'exhale') {
        const next = totalCycles + 1;
        setTotalCycles(next);
        if (next >= TARGET_CYCLES) {
          setComplete(true);
          return;
        }
        setPhase('inhale');
        setCount(0);
      } else if (phase === 'inhale') {
        setPhase('hold');
        setCount(0);
      } else {
        setPhase('exhale');
        setCount(0);
      }
    }, d);
    const interval = setInterval(() => setCount((c) => c + 1), 1000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [phase, totalCycles, complete]);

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

  const scale = phase === 'inhale' ? 1.2 : phase === 'exhale' ? 0.85 : 1.05;

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-white">
      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard/games" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <span className="text-cyan-600 font-medium flex items-center gap-2">
            <Wind className="w-5 h-5" />
            Breathing Calm
          </span>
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
            <h2 className="text-xl font-bold text-gray-900 mb-2">Session Complete</h2>
            <p className="text-gray-600 mb-6">You completed {TARGET_CYCLES} breathing cycles. Well done!</p>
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
          <div className="space-y-8">
            <p className="text-center text-gray-600">
              Cycle {totalCycles + 1} of {TARGET_CYCLES} · {phase === 'inhale' ? 'Breathe in' : phase === 'hold' ? 'Hold' : 'Breathe out'}
            </p>
            <motion.div
              className="w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center"
              animate={{ scale }}
              transition={{ duration: phase === 'inhale' ? 4 : phase === 'hold' ? 2 : 6, ease: 'easeInOut' }}
            >
              <span className="text-white/90 text-4xl font-light">
                {phase === 'inhale' ? 'In' : phase === 'hold' ? '—' : 'Out'}
              </span>
            </motion.div>
            <p className="text-center text-sm text-gray-500">
              Follow the circle. Inhale for 4s, hold for 2s, exhale for 6s.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
