import { BORDER_RADIUS_PX } from '../theme';

const CONTROLS_HEIGHT = 64;
const GAME_INFO_HEIGHT = 32;
const SEEK_BAR_HEIGHT = 34;

export const container = { bottom: 0, left: 0, position: 'fixed', right: 0, zIndex: 'appBar' };

export const bar = {
  borderBottom: 0,
  borderRadius: `${BORDER_RADIUS_PX.large}px ${BORDER_RADIUS_PX.large}px 0 0`,
  display: 'flex',
  flexDirection: 'column',
  position: 'relative'
};

export const controls = { alignItems: 'center', display: 'flex', gap: 2, height: CONTROLS_HEIGHT, overflowX: 'auto', px: 2 };
export const side = { alignItems: 'center', display: 'flex', flex: 1, gap: 2, justifyContent: 'space-between' };

export const getBarHeight = (isCs2) => CONTROLS_HEIGHT + SEEK_BAR_HEIGHT + (isCs2 ? GAME_INFO_HEIGHT : 0);
