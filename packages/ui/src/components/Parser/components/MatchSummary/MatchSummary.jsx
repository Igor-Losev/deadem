import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { memo, useMemo, useState } from 'react';

import EmptyState from './../EmptyState';

import { BORDER_COLORS, ENTITY_LINK_STYLE, ROW_COLORS, TEAM_COLORS, TEXT_COLORS } from './../../theme';
import { compare } from './../../utils';

import { useCurrentTick } from './../../tickStore';

import { CS2_COLUMNS, getCs2PlayerKey, getCs2Players, getCs2Team } from './helpers/cs2Players';
import { DEADLOCK_COLUMNS, getDeadlockPlayerKey, getDeadlockPlayers, getDeadlockTeam } from './helpers/deadlockPlayers';
import { DOTA_COLUMNS, getDotaPlayerKey, getDotaPlayers, getDotaTeam } from './helpers/dotaPlayers';

const TEAM_ROW_COLORS = Object.fromEntries(Object.entries(TEAM_COLORS).map(([ team, color ]) => [ team, {
  bg: alpha(color, 0.08),
  border: alpha(color, 0.4),
  hover: alpha(color, 0.15)
} ]));

const PLAYER_LINK_STYLE = { ...ENTITY_LINK_STYLE, color: 'inherit', textDecorationColor: TEXT_COLORS.tertiary };

const FALLBACK_COLOR = { bg: 'transparent', border: BORDER_COLORS.strong, hover: ROW_COLORS.hover };

const DOTA_ADAPTER = {
  columns: DOTA_COLUMNS,
  getPlayers: getDotaPlayers,
  getTeam: getDotaTeam,
  getKey: getDotaPlayerKey
};

const DEADLOCK_ADAPTER = {
  columns: DEADLOCK_COLUMNS,
  getPlayers: getDeadlockPlayers,
  getTeam: getDeadlockTeam,
  getKey: getDeadlockPlayerKey
};

const CS2_ADAPTER = {
  columns: CS2_COLUMNS,
  getPlayers: getCs2Players,
  getTeam: getCs2Team,
  getKey: getCs2PlayerKey
};

function getAdapter(library) {
  switch (library?.gameCode) {
    case 'dota2': return DOTA_ADAPTER;
    case 'cs2': return CS2_ADAPTER;
    default: return DEADLOCK_ADAPTER;
  }
}

function MatchSummary({ active, demo, library, onEntityOpen, seeking, tickStore, contentVersion }) {
  const [orderBy, setOrderBy] = useState('Team');
  const [order, setOrder] = useState('asc');

  const tick = useCurrentTick(tickStore, active && !seeking);

  const adapter = useMemo(() => getAdapter(library), [library]);
  const players = useMemo(() => adapter.getPlayers(demo), [adapter, demo, tick, contentVersion]);

  const sortedPlayers = useMemo(() => {
    const activeColumn = adapter.columns.find((column) => column.header === orderBy) ?? adapter.columns[0];

    return [...players].sort((left, right) => {
      const comparison = compare(activeColumn.value(left), activeColumn.value(right));

      return order === 'asc' ? comparison : -comparison;
    });
  }, [players, adapter, orderBy, order]);

  const handleSort = (header) => {
    if (orderBy === header) {
      setOrder((previous) => previous === 'asc' ? 'desc' : 'asc');
      return;
    }

    setOrderBy(header);
    setOrder('asc');
  };

  if (!players.length) {
    return <EmptyState icon={PeopleOutlineIcon} text='No players at this tick. Press Play or move the timeline forward.' />;
  }

  let previousTeam = null;

  return (
    <Table size='small' stickyHeader>
      <TableHead>
        <TableRow>
          {adapter.columns.map((column) => (
            <TableCell key={column.header} align={column.align} sx={{ fontWeight: 'bold', width: column.width }}>
              <TableSortLabel
                active={orderBy === column.header}
                direction={orderBy === column.header ? order : 'asc'}
                onClick={() => handleSort(column.header)}
              >
                {column.header}
              </TableSortLabel>
            </TableCell>
          ))}
        </TableRow>
      </TableHead>

      <TableBody>
        {sortedPlayers.map((player, index) => {
          const team = adapter.getTeam(player);
          const color = TEAM_ROW_COLORS[team] ?? FALLBACK_COLOR;
          const isNewTeam = team !== previousTeam;

          previousTeam = team;

          return (
            <TableRow
              key={adapter.getKey(player, index)}
              sx={{
                bgcolor: color.bg,
                borderTop: isNewTeam && index > 0 ? `2px solid ${color.border}` : undefined,
                '&:hover': { bgcolor: color.hover }
              }}
            >
              {adapter.columns.map((column) => (
                <TableCell
                  key={column.header}
                  align={column.align}
                  sx={{
                    borderLeft: column.header === 'Player' ? `3px solid ${color.border}` : undefined,
                    color: column.color,
                    width: column.width
                  }}
                >
                  {column.header === 'Player' && player.handle !== undefined
                    ? <span onClick={() => onEntityOpen(player.handle)} style={PLAYER_LINK_STYLE} title='Open entity'>{column.selector(player)}</span>
                    : column.selector(player)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default memo(MatchSummary);
