const SECONDS_BEFORE = 10;
const SECONDS_AFTER = 5;

/**
 * Creates a clip around the current tick. Without a slot the game chooses the camera.
 */
export function createClip({ ticks: { interval, last }, tickStore }, slot = null) {
  const tick = tickStore.getCurrent();

  return {
    from: Math.max(tick - Math.round(SECONDS_BEFORE / interval), 0),
    slot,
    to: Math.min(tick + Math.round(SECONDS_AFTER / interval), last)
  };
}

export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);

  Object.assign(document.createElement('a'), { download: name, href: url }).click();

  URL.revokeObjectURL(url);
}
