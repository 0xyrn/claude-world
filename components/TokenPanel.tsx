'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TOKEN_CONFIG } from '@/data/token';

interface Props {
  smolCount: number;
}

function truncateAddress(addr: string) {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

export default function TokenPanel({ smolCount }: Props) {
  const [copied, setCopied] = useState(false);
  const { name, ticker, description, contractAddress, pumpFunUrl, socials, totalSupply } = TOKEN_CONFIG;

  const hasCA = contractAddress.length > 0;
  const hasPumpFun = pumpFunUrl.length > 0;
  const hasTwitter = socials.twitter.length > 0;
  const hasTelegram = socials.telegram.length > 0;
  const hasSocials = hasTwitter || hasTelegram;

  const handleCopy = async () => {
    if (!hasCA) return;
    await navigator.clipboard.writeText(contractAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 20 }}
      className="fixed bottom-6 left-4 z-20 w-[320px] bg-black/40 backdrop-blur-xl rounded-3xl border border-white/10 p-5 pointer-events-auto"
    >
      {/* Header */}
      <div className="mb-3">
        <h2 className="text-white font-bold text-xl tracking-tight">
          <span className="mr-1.5">🪐</span>{name}
        </h2>
        <p className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400 font-bold text-sm">
          {ticker}
        </p>
      </div>

      {/* Description */}
      <p className="text-white/60 text-sm mb-4 leading-relaxed">{description}</p>

      {/* Buy Button */}
      {hasPumpFun ? (
        <a
          href={pumpFunUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold text-sm py-3 rounded-xl hover:brightness-110 transition-all shadow-lg shadow-orange-500/20 mb-4"
        >
          🚀 Buy on PumpFun
        </a>
      ) : (
        <button
          disabled
          className="block w-full text-center bg-white/10 text-white/40 font-bold text-sm py-3 rounded-xl cursor-not-allowed mb-4"
        >
          🚀 Buy on PumpFun
        </button>
      )}

      {/* Contract Address */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-white/40 text-xs">CA:</span>
        {hasCA ? (
          <>
            <span className="text-white/70 text-xs font-mono">{truncateAddress(contractAddress)}</span>
            <button
              onClick={handleCopy}
              className="text-white/40 hover:text-white/80 text-xs transition-colors"
            >
              {copied ? '✓' : '📋'}
            </button>
          </>
        ) : (
          <span className="text-white/30 text-xs italic">Coming soon</span>
        )}
      </div>

      {/* Socials */}
      {hasSocials && (
        <div className="flex items-center gap-3 mb-4">
          {hasTwitter && (
            <a
              href={socials.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-white/50 hover:text-white/90 text-xs transition-colors"
            >
              🐦 Twitter
            </a>
          )}
          {hasTelegram && (
            <a
              href={socials.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-white/50 hover:text-white/90 text-xs transition-colors"
            >
              ✈️ Telegram
            </a>
          )}
        </div>
      )}

      {/* Footer stats */}
      <div className="border-t border-white/5 pt-3 flex flex-col gap-1">
        <span className="text-white/30 text-xs">Supply: {totalSupply}</span>
        <span className="text-white/30 text-xs">
          {smolCount} smol{smolCount !== 1 ? 's' : ''} vibing 🌍
        </span>
      </div>
    </motion.div>
  );
}
