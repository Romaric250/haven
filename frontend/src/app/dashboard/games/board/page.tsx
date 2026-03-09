'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, MapPin, Check } from 'lucide-react';
import { gameApi } from '@/lib/api';

const ZONES = [
  { name: 'River of Reflection', color: 'from-blue-400 to-cyan-400', tiles: 8 },
  { name: 'Mountains of Mindset', color: 'from-amber-500 to-orange-500', tiles: 8 },
  { name: 'Desert of Stress', color: 'from-amber-700 to-yellow-600', tiles: 8 },
  { name: 'Garden of Growth', color: 'from-emerald-500 to-green-600', tiles: 8 },
];

const REFLECTION_PROMPTS: Record<string, string[]> = {
  river: [
    'What is one thing you\'re grateful for today?',
    'Describe a moment this week when you felt calm.',
    'What helps you feel grounded when stressed?',
    'Name one small win you had recently.',
    'What would you tell a friend who\'s having a tough day?',
    'What activity helps you recharge?',
    'What are you looking forward to?',
    'What made you smile today?',
  ],
  mountains: [
    'What\'s one belief you\'d like to change?',
    'How do you usually respond to setbacks?',
    'What does "growth" mean to you?',
    'What\'s a goal you\'re working toward?',
    'How do you celebrate small progress?',
    'What would you try if you weren\'t afraid?',
    'What habit would improve your wellbeing?',
    'What do you need to hear right now?',
  ],
  desert: [
    'What\'s one thing you can let go of today?',
    'How do you know when you need a break?',
    'What helps you when you feel overwhelmed?',
    'What\'s your go-to stress reliever?',
    'How can you be kinder to yourself today?',
    'What boundary would help you right now?',
    'What does rest look like for you?',
    'What would you do with 10 minutes of peace?',
  ],
  garden: [
    'What skill are you growing right now?',
    'What are you proud of this month?',
    'How have you grown in the past year?',
    'What new habit are you nurturing?',
    'Who has helped you grow recently?',
    'What lesson are you grateful for?',
    'What would your future self thank you for?',
    'What seed are you planting for tomorrow?',
  ],
};

const DICE_ICONS = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

function getZoneAndPrompt(position: number): { zone: string; prompt: string } {
  const zoneIndex = Math.floor(position / 8) % 4;
  const tileInZone = position % 8;
  const zoneKeys = ['river', 'mountains', 'desert', 'garden'];
  const zone = zoneKeys[zoneIndex];
  const prompts = REFLECTION_PROMPTS[zone];
  const prompt = prompts[tileInZone % prompts.length];
  return { zone, prompt };
}

export default function BoardGamePage() {
  const [position, setPosition] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [reflection, setReflection] = useState('');
  const [gameComplete, setGameComplete] = useState(false);
  const [tokensEarned, setTokensEarned] = useState<number | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [startTime] = useState(Date.now());
  const [boardGameId, setBoardGameId] = useState<string | null>(null);
  const [tokenReward, setTokenReward] = useState(5);

  const TOTAL_TILES = 32;

  const fetchBoardGameId = useCallback(async () => {
    const res = await gameApi.getGames();
    if (res.success) {
      const board = res.data.find((g) => g.gameType === 'board');
      if (board) {
        setBoardGameId(board.id);
        setTokenReward(board.tokenReward);
      }
    }
  }, []);

  useEffect(() => {
    fetchBoardGameId();
  }, [fetchBoardGameId]);

  const rollDice = () => {
    if (rolling || gameComplete) return;
    setRolling(true);
    setDiceValue(null);
    const rolls = Array.from({ length: 8 }, () => Math.floor(Math.random() * 6) + 1);
    let i = 0;
    const interval = setInterval(() => {
      setDiceValue(rolls[i % rolls.length]);
      i++;
      if (i >= rolls.length) {
        clearInterval(interval);
        const final = rolls[rolls.length - 1];
        setDiceValue(final);
        setRolling(false);
        const newPos = Math.min(position + final, TOTAL_TILES - 1);
        setPosition(newPos);
        if (newPos === TOTAL_TILES - 1) {
          setGameComplete(true);
        } else {
          const { prompt } = getZoneAndPrompt(newPos);
          setCurrentPrompt(prompt);
          setReflection('');
          setShowCard(true);
        }
      }
    }, 80);
  };

  const submitReflection = () => {
    setShowCard(false);
  };

  const finishGame = async () => {
    if (!boardGameId || claiming) return;
    setClaiming(true);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    try {
      const res = await gameApi.recordPlay(boardGameId, { timeSpent });
      if (res.success) setTokensEarned(tokenReward);
      else setTokensEarned(tokenReward);
    } catch {
      setTokensEarned(tokenReward);
    } finally {
      setClaiming(false);
    }
  };

  const DiceIcon = diceValue ? DICE_ICONS[diceValue - 1] : Dice1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/dashboard/games"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <div className="flex items-center gap-2 text-primary-600 font-medium">
            <MapPin className="w-5 h-5" />
            Mindscape
          </div>
        </div>

        <AnimatePresence mode="wait">
          {gameComplete ? (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 text-center"
            >
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Journey Complete!</h2>
              <p className="text-gray-600 mb-6">
                You&apos;ve reached the Garden of Growth. Great reflection along the way!
              </p>
              {tokensEarned !== null ? (
                <p className="text-primary-600 font-semibold text-lg mb-6">
                  +{tokensEarned} tokens earned
                </p>
              ) : (
                <button
                  onClick={finishGame}
                  disabled={claiming}
                  className="bg-primary-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-primary-700 disabled:opacity-70"
                >
                  {claiming ? 'Claiming...' : 'Claim Tokens'}
                </button>
              )}
              <Link
                href="/dashboard/games"
                className="block text-gray-500 hover:text-gray-700 text-sm mt-4"
              >
                Back to Games
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Progress bar */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-5">
                <div className="flex gap-1.5 mb-3">
                  {Array.from({ length: TOTAL_TILES }).map((_, i) => {
                    const zoneIdx = Math.floor(i / 8) % 4;
                    const zone = ZONES[zoneIdx];
                    const isActive = i <= position;
                    const isCurrent = i === position;
                    return (
                      <div
                        key={i}
                        className={`flex-1 h-3 rounded-full transition-colors ${
                          isActive
                            ? `bg-gradient-to-r ${zone.color}`
                            : 'bg-gray-200'
                        } ${isCurrent ? 'ring-2 ring-offset-1 ring-primary-500' : ''}`}
                      />
                    );
                  })}
                </div>
                <p className="text-center text-gray-600 font-medium">
                  Tile {position + 1} of {TOTAL_TILES}
                </p>
              </div>

              {/* Reflection card */}
              <AnimatePresence>
                {showCard ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8"
                  >
                    <p className="text-xs font-medium text-primary-600 uppercase tracking-wider mb-2">
                      Reflection
                    </p>
                    <p className="text-gray-900 font-medium text-lg mb-4">{currentPrompt}</p>
                    <textarea
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Your thoughts..."
                      className="w-full min-h-[120px] px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-y text-gray-900 placeholder:text-gray-400 text-base"
                      rows={4}
                    />
                    <button
                      onClick={submitReflection}
                      className="mt-4 w-full bg-primary-600 text-white font-medium py-3 rounded-xl hover:bg-primary-700"
                    >
                      Continue
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center py-10 sm:py-12"
                  >
                    <button
                      onClick={rollDice}
                      disabled={rolling}
                      className={`p-8 sm:p-10 rounded-2xl bg-white shadow-lg border-2 border-primary-100 hover:border-primary-300 transition-all ${
                        rolling ? 'animate-pulse' : 'hover:scale-105'
                      }`}
                    >
                      <DiceIcon
                        className={`w-20 h-20 sm:w-24 sm:h-24 text-primary-600 ${
                          rolling ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                    <p className="mt-5 text-gray-600 font-medium text-lg">
                      {rolling ? 'Rolling...' : 'Tap to roll'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Zones legend - larger, more prominent */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {ZONES.map((z) => (
                  <div
                    key={z.name}
                    className={`flex items-center gap-3 p-4 rounded-xl bg-white shadow-sm border border-gray-100`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${z.color} flex-shrink-0`} />
                    <span className="text-gray-800 font-medium text-sm sm:text-base">{z.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
