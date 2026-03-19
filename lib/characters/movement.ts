import { SmolCharacter, SKILLS } from '@/types/world';
import { pois } from '@/data/pois';

const TILE_SIZE = 32;
const BUBBLE_DURATION = 180; // ~3 seconds at 60fps
const BASE_SPEED_MIN = 0.5;
const BASE_SPEED_MAX = 1.0;
const DRUNK_DURATION = 1800; // ~30 seconds
const BOOST_DURATION = 3600; // ~60 seconds
const BOOST_SPEED_MULT = 1.8;

function randomPOI(excludeId: string | null): string {
  const available = pois.filter((p) => p.id !== excludeId);
  return available[Math.floor(Math.random() * available.length)].id;
}

function poiCenter(poiId: string): { x: number; y: number } {
  const poi = pois.find((p) => p.id === poiId);
  if (!poi) return { x: 200, y: 200 };
  const offsetX = (Math.random() - 0.5) * poi.width * TILE_SIZE;
  const offsetY = poi.height * TILE_SIZE + Math.random() * TILE_SIZE;
  return {
    x: poi.x * TILE_SIZE + (poi.width * TILE_SIZE) / 2 + offsetX,
    y: poi.y * TILE_SIZE + offsetY,
  };
}

// Called when smol finishes its activity inside a POI
function resolveActivity(smol: SmolCharacter): SmolCharacter {
  const poi = pois.find((p) => p.id === smol.activityPOI);
  if (!poi) return { ...smol, activity: 'idle', activityPOI: null };

  let coins = smol.coins;
  let activity: SmolCharacter['activity'] = 'idle';
  let activityTimer = 0;
  let statusBubble: string | null = null;
  let speed = smol.speed;

  switch (poi.activityType) {
    case 'coma':
      activity = 'coma';
      activityTimer = smol.skill === 'chef' ? 300 : 600;
      statusBubble = smol.skill === 'chef' ? '\u{1F480} rugged... (chef recovers fast!)' : '\u{1F480} rugged...';
      break;

    case 'bank': {
      let earned = 5 + Math.floor(Math.random() * 20);
      if (smol.skill === 'whale') earned *= 2;
      coins += earned;
      statusBubble = smol.skill === 'whale' ? `\u{1FA99}+${earned} \u{1F40B}2x!` : `\u{1FA99}+${earned}`;
      break;
    }

    case 'tavern':
      activity = 'drunk';
      activityTimer = smol.skill === 'social' ? DRUNK_DURATION / 2 : DRUNK_DURATION;
      statusBubble = smol.skill === 'social' ? '\u{1F37A} hic! (handles it well)' : '\u{1F37A} hic!';
      break;

    case 'trade': {
      const winThreshold = smol.skill === 'trader' ? 0.35 : 0.5;
      const win = Math.random() > winThreshold;
      const amount = 3 + Math.floor(Math.random() * 15);
      if (win) {
        coins += amount;
        statusBubble = `\u{1F4C8} +${amount}`;
      } else {
        const loss = smol.skill === 'diamond' ? Math.floor(amount / 2) : amount;
        coins = Math.max(0, coins - loss);
        statusBubble = `\u{1F4C9} -${loss}`;
      }
      break;
    }

    case 'meditate':
      activity = 'boosted';
      activityTimer = smol.skill === 'diamond' ? BOOST_DURATION * 2 : BOOST_DURATION;
      speed = (BASE_SPEED_MIN + (BASE_SPEED_MAX - BASE_SPEED_MIN) / 2) * BOOST_SPEED_MULT;
      statusBubble = smol.skill === 'diamond' ? '\u{1F48E} powered up! (2x duration!)' : '\u{1F48E} powered up!';
      break;

    case 'swim':
      activity = 'swimming';
      activityTimer = 300; // swim around for a bit after
      statusBubble = '\u{1F4A6} splash!';
      break;

    case 'stargaze':
      if (smol.skill === 'wizard') coins += 5;
      statusBubble = smol.skill === 'wizard' ? '\u{2B50} inspired! +5\u{1FA99}' : '\u{2B50} inspired!';
      break;

    case 'lost': {
      const outcomes = [
        { bubble: '\u{1FA99}+10 found treasure!', coinDelta: 10 },
        { bubble: '\u{1F480} got lost...', coinDelta: -5 },
        { bubble: '\u{1F344} found mushroom!', coinDelta: 3 },
        { bubble: '\u{1F47B} saw a ghost!', coinDelta: 0 },
        { bubble: '\u{1F48E} rare find!', coinDelta: 15 },
      ];
      let outcome: typeof outcomes[number];
      if (smol.skill === 'degen') {
        // 2x chance for rare find (index 4): weight it double
        const weights = [1, 1, 1, 1, 2]; // total 6
        const roll = Math.random() * 6;
        let cumulative = 0;
        let idx = 0;
        for (let i = 0; i < weights.length; i++) {
          cumulative += weights[i];
          if (roll < cumulative) { idx = i; break; }
        }
        outcome = outcomes[idx];
      } else {
        outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
      }
      coins = Math.max(0, coins + outcome.coinDelta);
      statusBubble = outcome.bubble;
      break;
    }

    case 'rest':
      statusBubble = '\u{1F634} well rested';
      break;

    case 'art':
      if (smol.skill === 'artist') coins += 3;
      statusBubble = smol.skill === 'artist' ? '\u{1F3A8} masterpiece! +3\u{1FA99}' : '\u{1F3A8} hmm...';
      break;

    case 'bridge': {
      const fell = smol.skill === 'lucky' ? false : Math.random() < 0.1;
      if (fell) {
        activity = 'coma';
        activityTimer = 300; // shorter coma than cave
        statusBubble = '\u{1F480} fell off!';
      } else {
        statusBubble = '\u{1F6B6} safe crossing';
      }
      break;
    }

    case 'chill':
      statusBubble = '\u{2764}\uFE0F zen mode';
      break;
  }

  return {
    ...smol,
    activity,
    activityTimer,
    activityPOI: activity === 'coma' ? smol.activityPOI : null,
    coins,
    statusBubble,
    bubbleTimer: BUBBLE_DURATION,
    speed,
  };
}

export function updateSmol(smol: SmolCharacter): SmolCharacter {
  // Backward compat: assign random skill if missing (old localStorage data)
  if (!smol.skill) {
    smol = { ...smol, skill: SKILLS[Math.floor(Math.random() * SKILLS.length)].id };
  }

  // Tick down bubble timer
  let bubbleTimer = smol.bubbleTimer > 0 ? smol.bubbleTimer - 1 : 0;
  let statusBubble = bubbleTimer > 0 ? smol.statusBubble : null;

  // === COMA state: lie down, count timer ===
  if (smol.activity === 'coma') {
    if (smol.activityTimer <= 1) {
      return {
        ...smol,
        activity: 'idle',
        activityTimer: 0,
        activityPOI: null,
        statusBubble: '\u{1F44B} survived!',
        bubbleTimer: BUBBLE_DURATION,
        waitTimer: 0, // pick new target next tick
        animFrame: smol.animFrame + 1,
      };
    }
    return {
      ...smol,
      activityTimer: smol.activityTimer - 1,
      animFrame: smol.animFrame + 1,
      bubbleTimer,
      statusBubble,
    };
  }

  // === INSIDE a POI: count down activity timer ===
  if (smol.activity === 'inside') {
    if (smol.activityTimer <= 1) {
      return resolveActivity(smol);
    }
    return {
      ...smol,
      activityTimer: smol.activityTimer - 1,
      animFrame: smol.animFrame + 1,
      bubbleTimer,
      statusBubble,
    };
  }

  // === Post-activity effects (drunk, boosted, swimming) — still move but with effects ===
  if (smol.activity === 'drunk' || smol.activity === 'boosted' || smol.activity === 'swimming') {
    if (smol.activityTimer <= 1) {
      // Effect wore off, return to normal
      const rawSpeed = BASE_SPEED_MIN + Math.random() * (BASE_SPEED_MAX - BASE_SPEED_MIN);
      const baseSpeed = smol.skill === 'speedster' ? rawSpeed * 1.5 : rawSpeed;
      return {
        ...smol,
        activity: 'idle',
        activityTimer: 0,
        speed: baseSpeed,
        animFrame: smol.animFrame + 1,
        bubbleTimer,
        statusBubble,
      };
    }
    // Continue with reduced timer but fall through to movement
  }

  // === WAITING at POI (idle, arrived) ===
  if (!smol.isMoving && smol.waitTimer > 0) {
    return {
      ...smol,
      waitTimer: smol.waitTimer - 1,
      animFrame: smol.animFrame + 1,
      bubbleTimer,
      statusBubble,
    };
  }

  // === Done waiting, pick new target ===
  if (!smol.isMoving && smol.waitTimer <= 0) {
    const newPOI = randomPOI(smol.targetPOI);
    const target = poiCenter(newPOI);
    return {
      ...smol,
      targetPOI: newPOI,
      targetX: target.x,
      targetY: target.y,
      isMoving: true,
      bubbleTimer,
      statusBubble,
    };
  }

  // === MOVEMENT ===
  const dx = smol.targetX - smol.x;
  const dy = smol.targetY - smol.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Drunk zigzag offset
  let moveX = 0;
  let moveY = 0;
  if (smol.activity === 'drunk') {
    moveX = Math.sin(smol.animFrame * 0.08) * 1.2;
  }

  const currentSpeed = smol.speed;

  // Arrived at destination — start activity
  if (dist < currentSpeed + 1) {
    const poi = pois.find((p) => p.id === smol.targetPOI);
    if (poi) {
      return {
        ...smol,
        x: smol.targetX,
        y: smol.targetY,
        isMoving: false,
        activity: 'inside',
        activityTimer: poi.activityDuration,
        activityPOI: poi.id,
        waitTimer: 0,
        animFrame: smol.animFrame + 1,
        bubbleTimer,
        statusBubble,
      };
    }
    // Fallback: no POI found
    return {
      ...smol,
      x: smol.targetX,
      y: smol.targetY,
      isMoving: false,
      waitTimer: 120,
      animFrame: smol.animFrame + 1,
      bubbleTimer,
      statusBubble,
    };
  }

  // Move toward target
  const nx = dx / dist;
  const ny = dy / dist;

  let direction: SmolCharacter['direction'] = smol.direction;
  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? 'right' : 'left';
  } else {
    direction = dy > 0 ? 'down' : 'up';
  }

  // Decrement post-activity timer while moving
  const newActivityTimer = (smol.activity === 'drunk' || smol.activity === 'boosted' || smol.activity === 'swimming')
    ? smol.activityTimer - 1
    : smol.activityTimer;

  return {
    ...smol,
    x: smol.x + nx * currentSpeed + moveX,
    y: smol.y + ny * currentSpeed + moveY,
    direction,
    animFrame: smol.animFrame + 1,
    activityTimer: newActivityTimer,
    bubbleTimer,
    statusBubble,
  };
}

export function createSmol(
  id: string,
  name: string,
  ownerName: string,
  bodyColor: string,
  hatType: string,
  hatColor: string,
  expression: string,
  accessory: string
): SmolCharacter {
  const spawnPOI = pois.find((p) => p.id === 'mint-house') ?? pois[0];
  const spawnX = spawnPOI.x * TILE_SIZE + (spawnPOI.width * TILE_SIZE) / 2;
  const spawnY = (spawnPOI.y + spawnPOI.height) * TILE_SIZE + TILE_SIZE;

  const skill = SKILLS[Math.floor(Math.random() * SKILLS.length)].id;
  const baseSpeed = BASE_SPEED_MIN + Math.random() * (BASE_SPEED_MAX - BASE_SPEED_MIN);

  return {
    id,
    name,
    ownerName,
    bodyColor,
    hatType,
    hatColor,
    expression,
    accessory,
    skill,
    x: spawnX,
    y: spawnY,
    targetPOI: null,
    targetX: spawnX,
    targetY: spawnY,
    speed: skill === 'speedster' ? baseSpeed * 1.5 : baseSpeed,
    direction: 'down',
    isMoving: false,
    waitTimer: 60,
    animFrame: 0,
    createdAt: Date.now(),
    activity: 'idle',
    activityTimer: 0,
    activityPOI: null,
    coins: 0,
    statusBubble: null,
    bubbleTimer: 0,
  };
}
