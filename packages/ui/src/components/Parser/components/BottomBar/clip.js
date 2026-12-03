const SECONDS_BEFORE = 10;
const SECONDS_AFTER = 5;

export function createClip(tick, ticks, tickInterval, slot) {
  return {
    from: Math.max(tick - Math.round(SECONDS_BEFORE / tickInterval), 0),
    slot,
    to: Math.min(tick + Math.round(SECONDS_AFTER / tickInterval), ticks.last)
  };
}

export function getClipRange({ from, to }, { last }) {
  return { from: Math.min(from, to, last), to: Math.min(Math.max(from, to), last) };
}
