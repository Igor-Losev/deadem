import { Box, MenuItem, Select } from '@mui/material';

import { FONT_SIZE, TEAM_COLORS } from '../../theme';

const SELECT_SX = { fontSize: FONT_SIZE.md, maxWidth: 180 };
const ITEM_SX = { fontSize: FONT_SIZE.md };
const DOT_SX = { borderRadius: '50%', display: 'inline-block', height: 8, mr: 1, width: 8 };
const MENU_PROPS = {
  anchorOrigin: { horizontal: 'left', vertical: 'top' },
  transformOrigin: { horizontal: 'left', vertical: 'bottom' }
};

export const ALL_PLAYERS = '';

function getPlayers(tracks) {
  const players = new Map(tracks.map((track) => [ track.key, track ]));

  return [ ...players.values() ].sort((left, right) => left.team - right.team || left.name.localeCompare(right.name));
}

export default function PlayerFilter({ onChange, playerKey, tracks }) {
  return (
    <Select
      MenuProps={MENU_PROPS}
      disableUnderline
      disabled={tracks.length === 0}
      displayEmpty
      onChange={(event) => onChange(event.target.value)}
      sx={SELECT_SX}
      value={tracks.length === 0 ? ALL_PLAYERS : playerKey}
      variant='standard'
    >
      <MenuItem dense sx={ITEM_SX} value={ALL_PLAYERS}>All players</MenuItem>
      {getPlayers(tracks).map(({ key, name, team }) => (
        <MenuItem dense key={key} sx={ITEM_SX} value={key}>
          <Box component='span' sx={{ ...DOT_SX, backgroundColor: TEAM_COLORS[team] }} />
          {name}
        </MenuItem>
      ))}
    </Select>
  );
}
