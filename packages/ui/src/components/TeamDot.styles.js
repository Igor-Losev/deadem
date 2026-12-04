import { TEAM_COLORS } from '../theme';

export const getDot = (team) => ({
  backgroundColor: TEAM_COLORS[team],
  borderRadius: '50%',
  display: 'inline-block',
  flexShrink: 0,
  height: 8,
  mr: 1,
  width: 8
});
