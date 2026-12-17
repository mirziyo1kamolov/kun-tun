export interface Clock { now(): number; }
export const systemClock: Clock = { now: () => Date.now() };
export function createFixedClock(timestamp: number): Clock {
  return { now: () => timestamp };
}
