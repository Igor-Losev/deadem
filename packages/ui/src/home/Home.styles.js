import * as shared from '../shared.styles';
import { FONT_SIZE } from '../theme';

export const start = { ...shared.screenCenter, flexDirection: 'column', gap: 1.5 };
export const title = { fontSize: '1.1rem', fontWeight: 500, mb: 0.5 };
export const games = { color: 'text.secondary', fontWeight: 400 };
export const footer = { bottom: 16, color: 'text.tertiary', fontSize: FONT_SIZE.sm, position: 'absolute', textAlign: 'center' };
