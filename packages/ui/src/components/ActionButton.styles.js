import { COLORS, ICON_SIZE } from '../theme';

export const button = { color: 'text.secondary', '&:hover': { color: 'text.primary' } };
export const activeButton = { color: COLORS.accent };
export const getIcon = (size) => ({ fontSize: ICON_SIZE[size] });
