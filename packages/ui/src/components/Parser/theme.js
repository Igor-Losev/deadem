import { amber, blue, deepPurple, green, orange, teal } from '@mui/material/colors';
import { alpha } from '@mui/material/styles';

export const COLORS = {
  accent: deepPurple.A100,
  accentBackground: alpha(deepPurple.A100, 0.12),
  accentStrong: deepPurple.A200,
  changed: amber[300],
  clip: amber[300],
  entityClass: deepPurple.A100,
  jsonBoolean: deepPurple.A200,
  jsonKey: deepPurple.A100,
  jsonNumber: green.A200,
  jsonString: teal[200],
  success: green.A200
};

export const TEXT_COLORS = {
  primary: 'rgba(255, 255, 255, 0.92)',
  secondary: 'rgba(255, 255, 255, 0.65)',
  tertiary: 'rgba(255, 255, 255, 0.5)',
  disabled: 'rgba(255, 255, 255, 0.3)'
};

export const SURFACE_COLORS = {
  page: '#0f0f1a',
  pageGradient: 'linear-gradient(145deg, #0f0f1a 0%, #1a1a2e 40%, #16213e 100%)',
  panel: 'rgba(36, 36, 58, 0.84)',
  panelOpaque: '#222238',
  raised: '#2d2d45',
  sunken: '#151522',
  header: 'rgba(255, 255, 255, 0.025)',
  tableHeader: '#1e1e2e',
  element: 'rgba(255, 255, 255, 0.08)'
};

export const BORDER_COLORS = {
  subtle: 'rgba(255, 255, 255, 0.08)',
  strong: 'rgba(255, 255, 255, 0.12)'
};

export const ROW_COLORS = {
  hover: 'rgba(255, 255, 255, 0.04)',
  selected: COLORS.accentBackground
};

export const TEAM_COLORS = {
  2: orange[400],
  3: blue[400]
};

export const SCROLLBAR_COLORS = {
  thumb: 'rgba(255, 255, 255, 0.15)',
  thumbHover: 'rgba(255, 255, 255, 0.25)'
};

export const BORDER_RADIUS_PX = {
  small: 6,
  large: 8
};

export const ICON_SIZE = {
  sm: '1rem',
  md: '1.25rem',
  lg: '1.5rem',
  xl: '2rem'
};

export const FONT_MONO = '\'SF Mono\', \'Fira Code\', \'Fira Mono\', Menlo, Consolas, monospace';

export const FONT_SIZE = {
  xs: '0.6875rem',
  sm: '0.75rem',
  md: '0.8125rem',
  lg: '0.875rem'
};

export const COLUMN_HEADER_STYLE = {
  color: TEXT_COLORS.tertiary,
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontWeight: 400,
  letterSpacing: '0.02em',
  textTransform: 'uppercase'
};

export const COUNT_BADGE_STYLE = {
  backgroundColor: alpha(COLORS.entityClass, 0.13),
  borderRadius: BORDER_RADIUS_PX.small,
  color: COLORS.entityClass,
  flexShrink: 0,
  fontSize: FONT_SIZE.xs,
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 600,
  lineHeight: '18px',
  padding: '0 5px'
};

export const TYPE_BADGE_STYLE = { ...COUNT_BADGE_STYLE, backgroundColor: SURFACE_COLORS.element, color: COLORS.jsonString };

/**
 * Covers the whole screen, so that the content is exactly in the middle of it.
 */
export const SCREEN_CENTER_SX = {
  alignItems: 'center',
  display: 'flex',
  inset: 0,
  justifyContent: 'center',
  pointerEvents: 'none',
  position: 'fixed',
  '& > *': { pointerEvents: 'auto' }
};

export const POPUP_SX = {
  backgroundColor: SURFACE_COLORS.raised,
  color: 'text.secondary',
  display: 'flex',
  flexDirection: 'column',
  fontSize: FONT_SIZE.md,
  '& .MuiButton-root': { fontSize: FONT_SIZE.md, height: 32, px: 1.5, textTransform: 'none' },
  '& .MuiInputBase-root': { fontSize: FONT_SIZE.md, fontVariantNumeric: 'tabular-nums', height: 32 }
};

export const POPUP_FOOTER_SX = { borderTop: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1, p: 1.5 };

export const TOOLBAR_BUTTON_SX = {
  backgroundColor: SURFACE_COLORS.header,
  border: `1px solid ${BORDER_COLORS.subtle}`,
  color: 'text.secondary',
  fontSize: FONT_SIZE.md,
  height: 32,
  minWidth: 0,
  px: 1.25,
  textTransform: 'none',
  '&:hover': { backgroundColor: ROW_COLORS.hover, borderColor: BORDER_COLORS.strong, color: 'text.primary' }
};

export const BAR_PANEL_SX = {
  backgroundColor: SURFACE_COLORS.raised,
  bottom: 'calc(100% + 8px)',
  boxShadow: '0 -8px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
  position: 'absolute',
  width: 320
};

export const LINK_BUTTON_SX = {
  background: 'none',
  border: 0,
  color: COLORS.accent,
  cursor: 'pointer',
  font: 'inherit',
  padding: 0,
  textDecoration: `underline dashed ${alpha(COLORS.accent, 0.5)}`,
  textUnderlineOffset: '3px',
  '&:hover': { color: COLORS.accentStrong, textDecorationStyle: 'solid' },
  '&:focus-visible': { outline: `2px solid ${COLORS.accent}`, outlineOffset: '2px' }
};

export const ENTITY_LINK_STYLE = {
  color: COLORS.jsonNumber,
  cursor: 'pointer',
  fontVariantNumeric: 'tabular-nums',
  textDecoration: `underline dashed ${alpha(COLORS.jsonNumber, 0.45)}`,
  textUnderlineOffset: 3
};
