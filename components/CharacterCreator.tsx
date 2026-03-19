'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BODY_COLORS,
  HAT_TYPES,
  HAT_COLORS,
  EXPRESSIONS,
  ACCESSORIES,
} from '@/types/world';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (config: {
    name: string;
    bodyColor: string;
    hatType: string;
    hatColor: string;
    expression: string;
    accessory: string;
  }) => void;
}

export default function CharacterCreator({ isOpen, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [bodyColor, setBodyColor] = useState(BODY_COLORS[0]);
  const [hatType, setHatType] = useState('none');
  const [hatColor, setHatColor] = useState(HAT_COLORS[0]);
  const [expression, setExpression] = useState('happy');
  const [accessory, setAccessory] = useState('none');
  const [step, setStep] = useState(0); // 0: name, 1: body, 2: hat, 3: face, 4: confirm

  const reset = () => {
    setName('');
    setBodyColor(BODY_COLORS[0]);
    setHatType('none');
    setHatColor(HAT_COLORS[0]);
    setExpression('happy');
    setAccessory('none');
    setStep(0);
  };

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate({ name: name.trim(), bodyColor, hatType, hatColor, expression, accessory });
    reset();
    onClose();
  };

  const expressionEmojis: Record<string, string> = {
    happy: '😊', chill: '😌', excited: '🤩', sleepy: '😴',
    cool: '😎', derp: '🤪', uwu: '🥺', sus: '🤨',
  };

  const accessoryEmojis: Record<string, string> = {
    none: '❌', scarf: '🧣', bow: '🎀', glasses: '👓',
    mustache: '🥸', blush: '☺️', sparkle: '✨', moon: '🌙',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="fixed right-0 top-0 bottom-0 w-80 bg-gradient-to-b from-purple-900/95 to-indigo-900/95 backdrop-blur-md border-l border-white/10 z-30 flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h2 className="text-lg font-bold text-white">Create Your Smol</h2>
            <button onClick={onClose} className="text-white/50 hover:text-white text-xl">✕</button>
          </div>

          <div className="flex-1 p-4 space-y-5">
            {/* Preview */}
            <div className="flex justify-center py-3">
              <div className="relative">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-4xl border-4 border-white/20"
                  style={{ backgroundColor: bodyColor }}
                >
                  {expressionEmojis[expression] ?? '😊'}
                </div>
                {hatType !== 'none' && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-5 rounded-t-full"
                    style={{ backgroundColor: hatColor }}
                  />
                )}
                {accessory !== 'none' && (
                  <span className="absolute -bottom-1 -right-1 text-lg">
                    {accessoryEmojis[accessory]}
                  </span>
                )}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="text-white/60 text-xs uppercase tracking-wider">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 12))}
                placeholder="lil degen"
                className="w-full mt-1 px-3 py-2 rounded-lg bg-white/10 text-white placeholder-white/30 border border-white/10 focus:border-yellow-400 focus:outline-none text-sm"
              />
            </div>

            {/* Body Color */}
            <div>
              <label className="text-white/60 text-xs uppercase tracking-wider">Body Color</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {BODY_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setBodyColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      bodyColor === c ? 'border-yellow-400 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Hat */}
            <div>
              <label className="text-white/60 text-xs uppercase tracking-wider">Hat</label>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {HAT_TYPES.map((h) => (
                  <button
                    key={h}
                    onClick={() => setHatType(h)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                      hatType === h
                        ? 'bg-yellow-400 text-purple-900 font-bold'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
              {hatType !== 'none' && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {HAT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setHatColor(c)}
                      className={`w-6 h-6 rounded-full border-2 ${
                        hatColor === c ? 'border-yellow-400 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Expression */}
            <div>
              <label className="text-white/60 text-xs uppercase tracking-wider">Expression</label>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {EXPRESSIONS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setExpression(e)}
                    className={`px-2 py-1 rounded-lg text-xs transition-colors ${
                      expression === e
                        ? 'bg-yellow-400 text-purple-900 font-bold'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {expressionEmojis[e]} {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessory */}
            <div>
              <label className="text-white/60 text-xs uppercase tracking-wider">Accessory</label>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ACCESSORIES.map((a) => (
                  <button
                    key={a}
                    onClick={() => setAccessory(a)}
                    className={`px-2 py-1 rounded-lg text-xs transition-colors ${
                      accessory === a
                        ? 'bg-yellow-400 text-purple-900 font-bold'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {accessoryEmojis[a]} {a}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Create button */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={handleCreate}
              disabled={!name.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-400 text-purple-900 font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:from-yellow-300 hover:to-orange-300 transition-colors"
            >
              Drop into Smol World ✨
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
