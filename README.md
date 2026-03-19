# Smol World

A cute, browser-based fantasy world simulator where you create chibi-style "smol" characters and watch them wander around a fantasy map.

## Features

- **Smol Generator**: Full character creator with body color, container type (cup, pot, cauldron, etc.), eyes, expression, hat, accessories, and personality
- **Fantasy World Map**: Animated 2D world with trees, mountains, clouds, and buildings where smols roam
- **AI-driven Behavior**: Each smol wanders, sleeps, dances, vibes, and sits based on their personality
- **Personality System**: Chill, Chaotic, Sleepy, Grumpy, Curious, or Dramatic — affects movement and status texts
- **Local Save**: All smols persist in localStorage
- **Mobile Friendly**: Responsive design

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- SVG-based character rendering
- localStorage for persistence

## Setup

```bash
cd smol-life
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/           # Next.js app router pages
├── components/    # React components
│   ├── SmolCharacter.tsx   # SVG character renderer
│   ├── SmolGenerator.tsx   # Character creator modal
│   ├── SmolInfo.tsx        # Character info popup
│   └── WorldMap.tsx        # Fantasy map with wandering smols
├── data/          # Game data (colors, personalities, names)
│   └── smolData.ts
├── hooks/         # (reserved for future hooks)
├── lib/           # Game logic utilities
│   ├── save.ts             # localStorage save/load
│   └── worldLogic.ts       # Movement, AI, map constants
└── types/         # TypeScript type definitions
    └── game.ts
```

## Customization

- **Add new body/container colors**: Edit `src/data/smolData.ts` → `BODY_COLORS` / `CONTAINER_COLORS`
- **Add new personalities**: Edit `src/data/smolData.ts` → `PERSONALITIES` + `STATUS_TEXTS`
- **Add accessories/hats**: Edit `src/data/smolData.ts` arrays + render logic in `SmolCharacter.tsx`
- **Change map size**: Edit `MAP_WIDTH` / `MAP_HEIGHT` in `src/lib/worldLogic.ts`
- **Tweak movement speed**: Edit `getSpeedForPersonality()` in `src/lib/worldLogic.ts`
