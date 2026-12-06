import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { memo, useMemo } from 'react';

import EmptyState from '../../components/EmptyState';
import HeaderCells from '../../components/HeaderCells';
import RowCells from '../../components/RowCells';
import useSort from '../../components/useSort';
import { useStore } from '../../player/store';

import { COLUMNS } from './columns';
import * as styles from './MatchSummary.styles';

function PlayerName({ handle, name, onEntityOpen }) {
  return handle === undefined ? name : <span onClick={() => onEntityOpen(handle)} style={styles.playerLink} title='Open entity'>{name}</span>;
}

function MatchSummary({ active, contentVersion, demoFile: { game, player: demoPlayer }, onEntityOpen, seeking }) {
  const tick = useStore(demoPlayer.tickStore, active && !seeking);

  const columns = COLUMNS[game.code];
  const [ , ...statColumns ] = columns;

  const players = useMemo(() => game.getPlayers(demoPlayer.getDemo()), [ contentVersion, demoPlayer, game, tick ]);
  const { sort, sortedRows } = useSort(players, columns, 'Team');

  if (players.length === 0) {
    return <EmptyState icon={PeopleOutlineIcon} text='No players at this tick. Press Play or move the timeline forward.' />;
  }

  return (
    <Table size='small' stickyHeader>
      <TableHead>
        <TableRow><HeaderCells columns={columns} sort={sort} /></TableRow>
      </TableHead>

      <TableBody>
        {sortedRows.map((player) => (
          <TableRow key={player.key} sx={styles.getRow(player.team)}>
            <TableCell><PlayerName handle={player.handle} name={player.name} onEntityOpen={onEntityOpen} /></TableCell>
            <RowCells columns={statColumns} row={player} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default memo(MatchSummary);
