import { BORDER_RADIUS_PX } from '../theme';

export const container = { bottom: 0, left: 0, position: 'fixed', right: 0, zIndex: 'appBar' };

export const bar = {
  borderBottom: 0,
  borderRadius: `${BORDER_RADIUS_PX.large}px ${BORDER_RADIUS_PX.large}px 0 0`,
  display: 'flex',
  flexDirection: 'column',
  position: 'relative'
};

export const controls = { alignItems: 'center', display: 'flex', gap: 2, overflowX: 'auto', px: 2 };
export const side = { alignItems: 'center', display: 'flex', flex: 1, gap: 2, justifyContent: 'space-between' };
