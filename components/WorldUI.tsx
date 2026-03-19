'use client';

import { motion } from 'framer-motion';
import TokenPanel from '@/components/TokenPanel';

interface Props {
  smolCount: number;
  username: string | null;
  onOpenAuth: () => void;
  onOpenCreator: () => void;
  onLogout: () => void;
}

export default function WorldUI({ smolCount, username, onOpenAuth, onOpenCreator, onLogout }: Props) {
  return (
    <>
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-20 flex items-center justify-end px-4 py-3 pointer-events-none">
        {/* Right - account */}
        <div className="pointer-events-auto flex items-center gap-2">
          {username ? (
            <>
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenCreator}
                className="bg-gradient-to-r from-yellow-400 to-orange-400 text-purple-900 font-bold text-sm px-4 py-2 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
              >
                + Create Smol
              </motion.button>
              <div className="bg-black/30 backdrop-blur-md rounded-xl px-3 py-2 border border-white/10">
                <span className="text-white text-xs">{username}</span>
                <button
                  onClick={onLogout}
                  className="text-white/40 hover:text-white/70 text-xs ml-2"
                >
                  ✕
                </button>
              </div>
            </>
          ) : (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenAuth}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-lg border border-white/10"
            >
              🔗 Connect
            </motion.button>
          )}
        </div>
      </div>

      {/* Bottom left - Token Panel */}
      <TokenPanel smolCount={smolCount} />

      {/* Bottom center - hint */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 0.6 }}
          transition={{ delay: 1 }}
          className="bg-black/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-white/40 text-xs"
        >
          drag to explore • create your smol to join
        </motion.div>
      </div>
    </>
  );
}
