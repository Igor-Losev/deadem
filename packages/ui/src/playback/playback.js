const SCORE_HEIGHT = 32;
const SEEK_BAR_HEIGHT = 34;

export const CONTROLS_HEIGHT = 64;

export function getBarHeight(hasScore) {
  return CONTROLS_HEIGHT + SEEK_BAR_HEIGHT + (hasScore ? SCORE_HEIGHT : 0);
}
