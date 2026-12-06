import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { memo, useMemo } from 'react';

import EmptyState from '../../components/EmptyState';
import HeaderCells from '../../components/HeaderCells';
import RowCells from '../../components/RowCells';
import useSort from '../../components/useSort';
import { useStore } from '../../player/store';
import * as shared from '../../theme/shared.styles';
import { BORDER_COLORS, ROW_COLORS, TEAM_COLORS, TEXT_COLORS } from '../../theme/tokens';

import { COLUMNS } from './summary';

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

const NO_TEAM_ROW = { background: 'transparent', border: BORDER_COLORS.strong, hover: ROW_COLORS.hover };

const TEAM_ROWS = Object.fromEntries(Object.entries(TEAM_COLORS).map(([ team, color ]) => [ team, {
  background: alpha(color, 0.08),
  border: alpha(color, 0.4),
  hover: alpha(color, 0.15)
} ]));

const styles = {
  getRow: (team) => {
    const { background, border, hover } = TEAM_ROWS[team] ?? NO_TEAM_ROW;

    return {
      backgroundColor: background,
      '&:hover': { backgroundColor: hover },
      '& > :first-of-type': { borderLeft: `3px solid ${border}` }
    };
  },

  playerLink: { ...shared.entityLink, color: 'inherit', textDecorationColor: TEXT_COLORS.tertiary }
};
