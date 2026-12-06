import { SURFACE_COLORS } from '../theme';

export const toolbar = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  borderBottom: '1px solid',
  borderColor: 'divider',
  columnGap: 1,
  display: 'flex',
  flexShrink: 0,
  minHeight: 44,
  px: 1.5,
  py: 0.5
};

export const wrappingToolbar = { ...toolbar, flexWrap: 'wrap', rowGap: 0.75 };
