import { Box, ListItemButton, Typography } from '@mui/material';

import { BORDER_RADIUS_PX, FONT_SIZE, TEAM_COLORS } from '../../theme';

export const TEAMS = [ { name: 'Team 1', team: 2 }, { name: 'Team 2', team: 3 } ];

const TEAMS_SX = { display: 'grid', gap: 1, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' };
const PLAYER_SX = { borderRadius: `${BORDER_RADIUS_PX.small}px`, pl: 3, pr: 1 };
const TEAM_SX = { ...PLAYER_SX, gap: 1, pl: 1 };
const DOT_SX = { borderRadius: '50%', flexShrink: 0, height: 8, width: 8 };

function getPlayers(tracks, team) {
  const players = new Map(tracks.filter((track) => track.team === team).map(({ key, name }) => [ key, { key, name, team } ]));

  return [ ...players.values() ].sort((left, right) => left.name.localeCompare(right.name));
}

export default function PlayerFilter({ onChange, selection, tracks }) {
  const getIsSelected = ({ key, team }) => key === selection.key && team === selection.team;

  return (
    <Box sx={TEAMS_SX}>
      {TEAMS.map((team) => (
        <div key={team.team}>
          <ListItemButton dense onClick={() => onChange(team)} selected={getIsSelected(team)} sx={TEAM_SX}>
            <Box sx={{ ...DOT_SX, backgroundColor: TEAM_COLORS[team.team] }} />
            <Typography fontSize={FONT_SIZE.md} fontWeight={600}>{team.name}</Typography>
          </ListItemButton>

          {getPlayers(tracks, team.team).map((player) => (
            <ListItemButton dense key={player.key} onClick={() => onChange(player)} selected={getIsSelected(player)} sx={PLAYER_SX}>
              <Typography fontSize={FONT_SIZE.md} noWrap>{player.name}</Typography>
            </ListItemButton>
          ))}
        </div>
      ))}
    </Box>
  );
}
