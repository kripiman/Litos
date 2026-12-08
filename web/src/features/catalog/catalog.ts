import type { Rock, RockDraft, RockStatus } from './rock';

export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function nextRockId(rocks: readonly Rock[], name: string): string {
  const base = slugify(name) || 'roca';
  const taken = new Set(rocks.map((rock) => rock.id));
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/** Fecha del calendario local: toISOString daría el día siguiente en Chile después de las 21:00. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addRock(rocks: readonly Rock[], draft: RockDraft, today: Date): Rock[] {
  const rock: Rock = {
    ...draft,
    id: nextRockId(rocks, draft.name),
    registeredAt: toIsoDate(today),
  };
  return [...rocks, rock];
}

export function updateRock(rocks: readonly Rock[], id: string, draft: RockDraft): Rock[] {
  assertExists(rocks, id);
  return rocks.map((rock) => (rock.id === id ? { ...rock, ...draft } : rock));
}

export function removeRock(rocks: readonly Rock[], id: string): Rock[] {
  assertExists(rocks, id);
  return rocks.filter((rock) => rock.id !== id);
}

export function setRockStatus(rocks: readonly Rock[], id: string, status: RockStatus): Rock[] {
  assertExists(rocks, id);
  return rocks.map((rock) => (rock.id === id ? { ...rock, status } : rock));
}

function assertExists(rocks: readonly Rock[], id: string): void {
  if (!rocks.some((rock) => rock.id === id)) {
    throw new Error(`No existe una roca con ID ${id}.`);
  }
}
