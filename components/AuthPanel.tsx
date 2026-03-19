'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAuth: (username: string) => void;
}

export default function AuthPanel({ isOpen, onClose, onAuth }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onAuth(username.trim());
      setUsername('');
      setPassword('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-b from-purple-900 to-indigo-900 rounded-2xl p-6 w-full max-w-sm border border-white/10 shadow-2xl"
          >
            <div className="text-center mb-6">
              <span className="text-4xl block mb-2">🌍</span>
              <h2 className="text-xl font-bold text-white">Smol World</h2>
              <p className="text-purple-300 text-sm mt-1">enter the tiny universe</p>
            </div>

            {/* Tab switch */}
            <div className="flex bg-white/5 rounded-lg p-1 mb-5">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                  mode === 'login' ? 'bg-white/15 text-white' : 'text-white/50'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                  mode === 'register' ? 'bg-white/15 text-white' : 'text-white/50'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.slice(0, 20))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/30 border border-white/10 focus:border-yellow-400 focus:outline-none text-sm"
                autoFocus
              />
              <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/30 border border-white/10 focus:border-yellow-400 focus:outline-none text-sm"
              />

              <button
                type="submit"
                disabled={!username.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-400 text-purple-900 font-bold text-sm disabled:opacity-40 hover:from-yellow-300 hover:to-orange-300 transition-colors"
              >
                {mode === 'login' ? 'Enter World' : 'Create Account'} →
              </button>
            </form>

            <p className="text-white/30 text-[10px] text-center mt-4">
              frontend only • backend coming soon™
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
