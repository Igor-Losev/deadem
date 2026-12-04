import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { memo, useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import getGame from '../../games/getGame';
import { useStore } from '../../player/store';
import compare from '../compare';

import getColumns from './getColumns';
import * as styles from './MatchSummary.styles';

function MatchSummary({ active, contentVersion, demoFile, onEntityOpen, seeking }) {
  const { library, player: demoPlayer } = demoFile;

  const [orderBy, setOrderBy] = useState('Team');
  const [order, setOrder] = useState('asc');

  const tick = useStore(demoPlayer.tickStore, active && !seeking);

  const columns = getColumns(library);
  const demo = demoPlayer.getDemo();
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

  return (
    <Table size='small' stickyHeader>
      <TableHead>
        <TableRow>
          {columns.map((column) => (
            <TableCell key={column.header} align={column.align} sx={{ width: column.width }}>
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
        {sortedPlayers.map((player) => (
          <TableRow key={player.key} sx={styles.getRow(player.team)}>
            {columns.map((column) => (
              <TableCell key={column.header} align={column.align} sx={{ color: column.color, width: column.width }}>
                {column.header === 'Player' && player.handle !== undefined
                  ? <span onClick={() => onEntityOpen(player.handle)} style={styles.playerLink} title='Open entity'>{column.selector(player)}</span>
                  : column.selector(player)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default memo(MatchSummary);
