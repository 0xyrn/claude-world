import { SmolCharacter, UserAccount } from '@/types/world';

const SAVE_KEY = 'smol-world-state';
const USER_KEY = 'smol-world-user';

export function saveSmols(smols: SmolCharacter[]) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(smols));
  } catch { /* ignore */ }
}

export function loadSmols(): SmolCharacter[] {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveUser(user: UserAccount) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* ignore */ }
}

export function loadUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAll() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}
