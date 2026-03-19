export interface Position {
  x: number;
  y: number;
}

export type ActivityType =
  | 'coma'      // Rugged Cave — lies down, long timer
  | 'bank'      // Solana Bank — earn coins
  | 'tavern'    // PumpFun Tavern — gets drunk
  | 'trade'     // DEX Market — 50/50 win/lose
  | 'meditate'  // Diamond Hands Temple — speed boost
  | 'swim'      // Whale Lake — relax in water
  | 'stargaze'  // Moon Tower — watch stars
  | 'lost'      // Degen Forest — random outcome
  | 'rest'      // Mint House — simple rest
  | 'art'       // NFT Gallery — mood boost
  | 'bridge'    // REKT Bridge — small risk
  | 'chill';    // HODL Park — sit and relax

export interface POI {
  id: string;
  name: string;
  emoji: string;
  x: number; // tile position
  y: number;
  width: number; // in tiles
  height: number;
  color: string; // building color
  roofColor: string;
  description: string;
  activityType: ActivityType;
  activityDuration: number; // ticks to stay inside
}

export const SKILLS = [
  { id: 'trader',   emoji: '📈', label: 'Trader',   desc: 'Higher win rate at DEX' },
  { id: 'diamond',  emoji: '💎', label: 'Diamond Hands', desc: 'Longer boosts, less losses' },
  { id: 'degen',    emoji: '🎰', label: 'Degen',    desc: 'Lucky in the forest' },
  { id: 'whale',    emoji: '🐋', label: 'Whale',    desc: 'Earns double at bank' },
  { id: 'chef',     emoji: '🍳', label: 'Chef',     desc: 'Recovers from coma faster' },
  { id: 'wizard',   emoji: '🔮', label: 'Wizard',   desc: 'Earns coins stargazing' },
  { id: 'artist',   emoji: '🎨', label: 'Artist',   desc: 'Earns coins at gallery' },
  { id: 'speedster',emoji: '⚡', label: 'Speedster',desc: 'Moves faster' },
  { id: 'lucky',    emoji: '🍀', label: 'Lucky',    desc: 'Never falls off bridges' },
  { id: 'social',   emoji: '🎤', label: 'Social',   desc: 'Handles drinks better' },
] as const;

export interface SmolCharacter {
  id: string;
  name: string;
  ownerName: string;
  bodyColor: string;
  hatType: string;
  hatColor: string;
  expression: string;
  accessory: string;
  skill: string;
  // Movement state
  x: number; // pixel position
  y: number;
  targetPOI: string | null;
  targetX: number;
  targetY: number;
  speed: number;
  direction: 'left' | 'right' | 'up' | 'down';
  isMoving: boolean;
  waitTimer: number; // ticks to wait at POI
  animFrame: number;
  createdAt: number;
  // Activity system
  activity: 'idle' | 'inside' | 'coma' | 'drunk' | 'boosted' | 'swimming' | 'lost';
  activityTimer: number;
  activityPOI: string | null;
  coins: number;
  statusBubble: string | null;
  bubbleTimer: number;
}

export interface WorldState {
  smols: SmolCharacter[];
  cameraX: number;
  cameraY: number;
  zoom: number;
}

export interface UserAccount {
  username: string;
  smolId: string | null;
  createdAt: number;
}

// Character creation options
export const BODY_COLORS = [
  '#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF',
  '#E8BAFF', '#FFB3E6', '#B3FFE6', '#FFE6B3', '#B3D9FF',
  '#D4A5FF', '#FF9E9E', '#9EFFB3', '#9ED4FF', '#FFD39E',
];

export const HAT_TYPES = ['none', 'beanie', 'crown', 'wizard', 'cap', 'horns', 'halo', 'antenna'];

export const HAT_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#FF8C42', '#98D8C8', '#F06292', '#7C4DFF',
];

export const EXPRESSIONS = ['happy', 'chill', 'excited', 'sleepy', 'cool', 'derp', 'uwu', 'sus'];

export const ACCESSORIES = ['none', 'scarf', 'bow', 'glasses', 'mustache', 'blush', 'sparkle', 'moon'];
