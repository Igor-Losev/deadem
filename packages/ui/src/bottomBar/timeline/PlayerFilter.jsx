import { Box, SvgIcon } from '@mui/material';

import ListRow from '../../components/ListRow';
import Navigation from '../../components/Navigation';
import TeamDot from '../../components/TeamDot';
import { getTeamPlayers, TEAMS } from '../../games/teams';
import { FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme';

import { EVENT_TYPES } from './eventTypes';
import getSelectedTracks from './getSelectedTracks';

const TAB_SX = { fontSize: FONT_SIZE.md, minHeight: 40, py: 0 };
const TABS_PROPS = { sx: { minHeight: 40 }, variant: 'fullWidth' };
const LIST_SX = { borderBottom: 1, borderColor: 'divider', py: 0.5 };
const ROW_STYLE = { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.md, lineHeight: '24px', padding: '3px 16px' };
const HEADER_STYLE = { ...ROW_STYLE, color: TEXT_COLORS.tertiary };
const NAME_STYLE = { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const COUNT_STYLE = { display: 'flex', fontVariantNumeric: 'tabular-nums', justifyContent: 'flex-end', width: 40 };

function countEvents(tracks, type) {
  return tracks.reduce((count, track) => track.type === type ? count + track.ticks.length : count, 0);
}

export default function PlayerFilter({ onChange, selection, tracks, types }) {
  const teamIndex = TEAMS.findIndex(({ team }) => team === selection.team);
  const team = TEAMS[teamIndex];

  const tabs = TEAMS.map((item) => ({
    key: `events-team-${item.team}`,
    props: { label: <span><TeamDot team={item.team} />{item.name}</span>, sx: TAB_SX }
  }));

  return (
    <>
      <Navigation active={teamIndex} onChange={(event, index) => onChange(TEAMS[index])} tabs={tabs} tabsProps={TABS_PROPS} />

      <Box sx={LIST_SX}>
        <div style={HEADER_STYLE}>
          <span style={NAME_STYLE}>Player</span>
          {types.map((type) => (
            <span key={type} style={COUNT_STYLE} title={EVENT_TYPES[type].title}>
              <SvgIcon sx={{ color: EVENT_TYPES[type].color, fontSize: ICON_SIZE.sm }}><path d={EVENT_TYPES[type].icon} /></SvgIcon>
            </span>
          ))}
        </div>

        {[ team, ...getTeamPlayers(tracks, team.team) ].map((option) => {
          const name = option === team ? 'All players' : option.name;

          return (
            <ListRow key={option.key ?? 'team'} onClick={() => onChange(option)} selected={option.key === selection.key} style={ROW_STYLE}>
              <span style={NAME_STYLE} title={name}>{name}</span>
              {types.map((type) => <span key={type} style={COUNT_STYLE}>{countEvents(getSelectedTracks(tracks, option), type)}</span>)}
            </ListRow>
          );
        })}
      </Box>
    </>
  );
}
