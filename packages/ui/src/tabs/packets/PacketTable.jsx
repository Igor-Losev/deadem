import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { memo, useMemo } from 'react';

import EmptyState from '../../components/EmptyState';
import HeaderCells from '../../components/HeaderCells';
import useSort from '../../components/useSort';
import { PACKET_HISTORY_SIZE } from '../../player/config';
import Query from '../Query';

import PacketRow from './PacketRow';
import { getIsMatch } from './packets';

const COLUMNS = [
  { descending: true, getValue: ({ sequence }) => sequence, header: 'Sequence' },
  { getValue: ({ tick }) => tick, header: 'Tick' },
  { getValue: ({ type }) => type.code, header: 'Type' }
];

function PacketTable({ diffTick, filter, history, onDiffOpen, onPacketOpen, onTabOpen }) {
  const query = useMemo(() => new Query(filter), [ filter ]);
  const packets = useMemo(() => history.filter((packet) => getIsMatch(packet, query)), [ history, query ]);

  const { sort, sortedRows } = useSort(packets, COLUMNS, 'Sequence');

  return (
    <Table size='small' stickyHeader>
      <TableHead>
        <TableRow>
          <HeaderCells columns={COLUMNS} sort={sort} />
          <TableCell>Messages</TableCell>
          <TableCell align='center'>Data</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {sortedRows.map((packet) => (
          <PacketRow
            columns={COLUMNS}
            hasDiff={packet.tick === diffTick}
            key={packet.sequence}
            onDiffOpen={onDiffOpen}
            onPacketOpen={onPacketOpen}
            onTabOpen={onTabOpen}
            packet={packet}
            query={query}
          />
        ))}

        {packets.length === 0 && (
          <TableRow>
            <TableCell colSpan={COLUMNS.length + 2}>
              {query.getIsEmpty()
                ? <EmptyState icon={InboxOutlinedIcon} text='No data' />
                : <EmptyState icon={SearchOffIcon} text={`None of the last ${PACKET_HISTORY_SIZE} packets match your filter`} />}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default memo(PacketTable);
