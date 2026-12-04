import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { memo, useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import getGame from '../../games/getGame';
import { useCurrentTick } from '../../player/tickStore';
import { BORDER_COLORS, ENTITY_LINK_STYLE, ROW_COLORS, TEAM_COLORS, TEXT_COLORS } from '../../theme';
import { compare } from '../utils';

import getColumns from './getColumns';

const TEAM_ROW_COLORS = Object.fromEntries(Object.entries(TEAM_COLORS).map(([ team, color ]) => [ team, {
  bg: alpha(color, 0.08),
  border: alpha(color, 0.4),
  hover: alpha(color, 0.15)
} ]));

const PLAYER_LINK_STYLE = { ...ENTITY_LINK_STYLE, color: 'inherit', textDecorationColor: TEXT_COLORS.tertiary };

const FALLBACK_COLOR = { bg: 'transparent', border: BORDER_COLORS.strong, hover: ROW_COLORS.hover };

function MatchSummary({ active, demo, library, onEntityOpen, seeking, tickStore, contentVersion }) {
  const [orderBy, setOrderBy] = useState('Team');
  const [order, setOrder] = useState('asc');

  const tick = useCurrentTick(tickStore, active && !seeking);

  const columns = getColumns(library);
  const game = getGame(library);
  const players = useMemo(() => game.getPlayers(demo), [game, demo, tick, contentVersion]);

  const sortedPlayers = useMemo(() => {
    const activeColumn = columns.find((column) => column.header === orderBy) ?? columns[0];

    return [...players].sort((left, right) => {
      const comparison = compare(activeColumn.value(left), activeColumn.value(right));

      return order === 'asc' ? comparison : -comparison;
    });
  }, [players, columns, orderBy, order]);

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
          {columns.map((column) => (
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
          const team = player.team;
          const color = TEAM_ROW_COLORS[team] ?? FALLBACK_COLOR;
          const isNewTeam = team !== previousTeam;

          previousTeam = team;

          return (
            <TableRow
              key={player.key}
              sx={{
                bgcolor: color.bg,
                borderTop: isNewTeam && index > 0 ? `2px solid ${color.border}` : undefined,
                '&:hover': { bgcolor: color.hover }
              }}
            >
              {columns.map((column) => (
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
