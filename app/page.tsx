'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { SmolCharacter, UserAccount } from '@/types/world';
import { createSmol } from '@/lib/characters/movement';
import { saveSmols, loadSmols, saveUser, loadUser, clearAll } from '@/lib/store';
import AuthPanel from '@/components/AuthPanel';
import CharacterCreator from '@/components/CharacterCreator';
import WorldUI from '@/components/WorldUI';

// Dynamic import to avoid SSR issues with canvas
const World = dynamic(() => import('@/components/World'), { ssr: false });

// Starter smols that exist in the world
function getStarterSmols(): SmolCharacter[] {
  return [
    createSmol('npc-1', 'ser degen', 'system', '#FFB3BA', 'wizard', '#7C4DFF', 'excited', 'sparkle'),
    createSmol('npc-2', 'lil hodl', 'system', '#BAFFC9', 'crown', '#FFD700', 'chill', 'glasses'),
    createSmol('npc-3', 'wagmi', 'system', '#BAE1FF', 'beanie', '#FF6B6B', 'happy', 'scarf'),
    createSmol('npc-4', 'rug survivor', 'system', '#FFFFBA', 'horns', '#FF4444', 'sus', 'mustache'),
    createSmol('npc-5', 'moon boy', 'system', '#E8BAFF', 'halo', '#FFD700', 'sleepy', 'moon'),
    createSmol('npc-6', 'paper hands', 'system', '#FFE6B3', 'cap', '#4ECDC4', 'derp', 'blush'),
    createSmol('npc-7', 'chad ape', 'system', '#B3FFE6', 'none', '#333', 'cool', 'glasses'),
    createSmol('npc-8', 'fren', 'system', '#FFB3E6', 'antenna', '#96CEB4', 'uwu', 'bow'),
  ];
}

export default function Home() {
  const [smols, setSmols] = useState<SmolCharacter[]>([]);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load state on mount
  useEffect(() => {
    const savedSmols = loadSmols();
    const savedUser = loadUser();

    if (savedSmols.length > 0) {
      setSmols(savedSmols);
    } else {
      setSmols(getStarterSmols());
    }

    if (savedUser) {
      setUser(savedUser);
    }
    setLoaded(true);
  }, []);

  // Save smols periodically
  const handleSmolsUpdate = useCallback((updated: SmolCharacter[]) => {
    setSmols(updated);
    saveSmols(updated);
  }, []);

  const handleAuth = useCallback((username: string) => {
    const account: UserAccount = {
      username,
      smolId: null,
      createdAt: Date.now(),
    };
    setUser(account);
    saveUser(account);
    setAuthOpen(false);
  }, []);

  const handleCreateSmol = useCallback(
    (config: {
      name: string;
      bodyColor: string;
      hatType: string;
      hatColor: string;
      expression: string;
      accessory: string;
    }) => {
      if (!user) return;
      const id = `smol-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newSmol = createSmol(
        id,
        config.name,
        user.username,
        config.bodyColor,
        config.hatType,
        config.hatColor,
        config.expression,
        config.accessory
      );
      const updated = [...smols, newSmol];
      setSmols(updated);
      saveSmols(updated);

      // Update user with smol id
      const updatedUser = { ...user, smolId: id };
      setUser(updatedUser);
      saveUser(updatedUser);
    },
    [user, smols]
  );

  const handleLogout = useCallback(() => {
    setUser(null);
    clearAll();
    setSmols(getStarterSmols());
  }, []);

  if (!loaded) {
    return (
      <div className="h-screen w-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-4xl animate-bounce">🌍</div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen overflow-hidden">
      <World smols={smols} onSmolsUpdate={handleSmolsUpdate} />
      <WorldUI
        smolCount={smols.length}
        username={user?.username ?? null}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCreator={() => {
          if (!user) {
            setAuthOpen(true);
          } else {
            setCreatorOpen(true);
          }
        }}
        onLogout={handleLogout}
      />
      <AuthPanel isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuth={handleAuth} />
      <CharacterCreator
        isOpen={creatorOpen}
        onClose={() => setCreatorOpen(false)}
        onCreate={handleCreateSmol}
      />
    </main>
  );
}
