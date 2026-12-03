import { Box, ListItemButton, Typography } from '@mui/material';

import { BORDER_RADIUS_PX, FONT_SIZE } from '../../theme';

import TeamDot from './TeamDot';
import { getTeamPlayers, TEAMS } from './teams';

const TEAMS_SX = { display: 'grid', gap: 1, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' };
const PLAYER_SX = { borderRadius: `${BORDER_RADIUS_PX.small}px`, pl: 3, pr: 1 };
const TEAM_SX = { ...PLAYER_SX, pl: 1 };

export default function PlayerFilter({ onChange, selection, tracks }) {
  const getIsSelected = ({ key, team }) => key === selection.key && team === selection.team;

  return (
    <Box sx={TEAMS_SX}>
      {TEAMS.map((team) => (
        <div key={team.team}>
          <ListItemButton dense onClick={() => onChange(team)} selected={getIsSelected(team)} sx={TEAM_SX}>
            <TeamDot team={team.team} />
            <Typography fontSize={FONT_SIZE.md} fontWeight={600}>{team.name}</Typography>
          </ListItemButton>

          {getTeamPlayers(tracks, team.team).map((player) => (
            <ListItemButton dense key={player.key} onClick={() => onChange(player)} selected={getIsSelected(player)} sx={PLAYER_SX}>
              <Typography fontSize={FONT_SIZE.md} noWrap>{player.name}</Typography>
            </ListItemButton>
          ))}
        </div>
      ))}
    </Box>
  );
}
