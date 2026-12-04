import { Box, SvgIcon } from '@mui/material';

import ListRow from '../../components/ListRow';
import Navigation from '../../components/Navigation';
import TeamDot from '../../components/TeamDot';
import { getTeamPlayers, TEAMS } from '../../games/teams';

import { EVENT_TYPES } from './eventTypes';
import getSelectedTracks from './getSelectedTracks';
import * as styles from './PlayerFilter.styles';

function countEvents(tracks, type) {
  return tracks.reduce((count, track) => track.type === type ? count + track.ticks.length : count, 0);
}

export default function PlayerFilter({ onChange, selection, tracks, types }) {
  const teamIndex = TEAMS.findIndex(({ team }) => team === selection.team);
  const team = TEAMS[teamIndex];

  const tabs = TEAMS.map((item) => ({
    key: `events-team-${item.team}`,
    label: <span><TeamDot team={item.team} />{item.name}</span>
  }));

  return (
    <>
      <Navigation active={teamIndex} dense onChange={(event, index) => onChange(TEAMS[index])} tabs={tabs} variant='fullWidth' />

      <Box sx={styles.list}>
        <div style={styles.header}>
          <span style={styles.name}>Player</span>
          {types.map((type) => (
            <span key={type} style={styles.count} title={EVENT_TYPES[type].title}>
              <SvgIcon htmlColor={EVENT_TYPES[type].color} sx={styles.icon}><path d={EVENT_TYPES[type].icon} /></SvgIcon>
            </span>
          ))}
        </div>

        {[ team, ...getTeamPlayers(tracks, team.team) ].map((option) => {
          const name = option === team ? 'All players' : option.name;

          return (
            <ListRow key={option.key ?? 'team'} onClick={() => onChange(option)} selected={option.key === selection.key} style={styles.row}>
              <span style={styles.name} title={name}>{name}</span>
              {types.map((type) => <span key={type} style={styles.count}>{countEvents(getSelectedTracks(tracks, option), type)}</span>)}
            </ListRow>
          );
        })}
      </Box>
    </>
  );
}
