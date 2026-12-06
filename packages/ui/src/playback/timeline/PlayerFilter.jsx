import { Box, SvgIcon } from '@mui/material';

import ListRow from '../../components/ListRow';
import Navigation from '../../components/Navigation';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import * as shared from '../../theme/shared.styles';
import { FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme/tokens';

import { EVENT_TYPES, getSelectedTracks } from './timeline';

function countEvents(tracks, type) {
  return tracks.reduce((count, track) => track.type === type ? count + track.ticks.length : count, 0);
}

function PlayerRow({ name, onClick, selected, tracks, types }) {
  return (
    <ListRow onClick={onClick} selected={selected} style={styles.row}>
      <span style={styles.name} title={name}>{name}</span>
      {types.map((type) => <span key={type} style={styles.count}>{countEvents(tracks, type)}</span>)}
    </ListRow>
  );
}

export default function PlayerFilter({ onChange, selection, tracks, types }) {
  const teamIndex = TEAMS.findIndex(({ team }) => team === selection.team);
  const team = TEAMS[teamIndex];

  const tabs = TEAMS.map((item) => ({ key: `events-team-${item.team}`, label: item.name }));

  return (
    <>
      <Navigation active={teamIndex} dense fullWidth onChange={(event, index) => onChange(TEAMS[index])} tabs={tabs} />

      <Box sx={styles.list}>
        <div style={styles.header}>
          <span style={styles.name}>Player</span>
          {types.map((type) => (
            <span key={type} style={styles.count} title={EVENT_TYPES[type].title}>
              <SvgIcon htmlColor={EVENT_TYPES[type].color} sx={styles.icon}><path d={EVENT_TYPES[type].icon} /></SvgIcon>
            </span>
          ))}
        </div>

        <PlayerRow name='All players' onClick={() => onChange(team)} selected={selection.key === undefined} tracks={getSelectedTracks(tracks, team)} types={types} />

        {getTeamPlayers(tracks, team.team).map((player) => (
          <PlayerRow
            key={player.key}
            name={player.name}
            onClick={() => onChange(player)}
            selected={player.key === selection.key}
            tracks={getSelectedTracks(tracks, player)}
            types={types}
          />
        ))}
      </Box>
    </>
  );
}

const baseRow = { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.md, lineHeight: '24px', padding: '3px 16px' };

const styles = {
  list: { borderBottom: 1, borderColor: 'divider', py: 0.5 },
  row: baseRow,
  header: { ...baseRow, color: TEXT_COLORS.tertiary },
  name: { ...shared.ellipsis, flex: 1 },
  count: { display: 'flex', fontVariantNumeric: 'tabular-nums', justifyContent: 'flex-end', width: 40 },
  icon: { fontSize: ICON_SIZE.sm }
};
