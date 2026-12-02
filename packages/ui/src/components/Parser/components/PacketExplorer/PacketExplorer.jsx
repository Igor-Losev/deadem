import { InboxOutlined as InboxOutlinedIcon, ManageSearch as ManageSearchIcon, SearchOff as SearchOffIcon } from '@mui/icons-material';
import { Box, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel, Tooltip, Typography } from '@mui/material';
import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';

import DetailModal from './../DetailModal/DetailModal';
import EmptyState from './../EmptyState';
import FilterField from './../FilterField';
import PanelToolbar from './../PanelToolbar';

import { BORDER_COLORS, COLORS, FONT_MONO, FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme';
import { HighlightedJson, compare, jsonReplacer } from '../../utils';

const COLUMNS = [
  { header: 'Sequence', value: (packet) => packet.sequence, selector: (packet) => packet.sequence },
  { header: 'Tick', value: (packet) => packet.tick, selector: (packet) => packet.tick },
  { header: 'Type', value: (packet) => packet.type.code, selector: (packet) => packet.type.code }
];

const BREAKDOWN_LABEL_SX = {
  color: 'text.tertiary',
  fontSize: FONT_SIZE.xs,
  fontWeight: 400,
  letterSpacing: '0.02em',
  textTransform: 'uppercase'
};

const BREAKDOWN_ROW_SX = { alignItems: 'baseline', display: 'flex', gap: 3, px: 1.5 };

function matchesFilter(packet, lowerFilter) {
  if (packet.type.code.toLowerCase().includes(lowerFilter)) {
    return true;
  }

  const messages = packet.data?.messagePackets ?? [ ];

  return messages.some((message) => message.type.code.toLowerCase().includes(lowerFilter));
}

function stringifyPacket(packet) {
  let data;

  if (packet.type.heavy) {
    const hasMessages = Object.hasOwn(packet.data, 'messagePackets');
    const hasStringTables = Object.hasOwn(packet.data, 'stringTables');

    data = {
      ...hasMessages && {
        messagePackets: packet.data.messagePackets.map((message) => ({
          type: message.type.code,
          data: message.data
        }))
      },
      ...hasStringTables && { stringTables: packet.data.stringTables }
    };
  } else {
    data = packet.data;
  }

  return JSON.stringify({
    sequence: packet.sequence,
    tick: packet.tick,
    type: packet.type.code,
    data
  }, jsonReplacer, 2);
}

function getMessageTypeSummary(packet) {
  const counts = new Map();
  const list = packet.data?.messagePackets ?? [];

  for (let i = 0; i < list.length; i++) {
    const code = list[i].type.code;

    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  return Array.from(counts, ([code, count]) => ({ code, count }))
    .sort((left, right) => right.count - left.count || left.code.localeCompare(right.code));
}

const BREAKDOWN_TOOLTIP_SLOT_PROPS = {
  popper: {
    modifiers: [
      { name: 'preventOverflow', options: { boundary: 'clippingParents', padding: 8 } },
      { name: 'flip', options: { boundary: 'clippingParents', padding: 8 } }
    ]
  }
};

const BREAKDOWN_SX = { maxWidth: 360, minWidth: 240 };
const BREAKDOWN_HEAD_SX = { ...BREAKDOWN_ROW_SX, borderBottom: `1px solid ${BORDER_COLORS.subtle}`, py: 0.75 };
const BREAKDOWN_LIST_SX = { maxHeight: 220, overflowY: 'auto', py: 0.5 };
const BREAKDOWN_ITEM_SX = { ...BREAKDOWN_ROW_SX, py: 0.375 };
const BREAKDOWN_CODE_SX = { color: 'text.primary', flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const BREAKDOWN_COUNT_SX = { color: COLORS.jsonNumber, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, fontVariantNumeric: 'tabular-nums' };
const TYPE_HINT_SX = { borderBottom: '1px dashed', borderColor: 'text.disabled', '&:hover': { borderColor: 'text.secondary' } };

function MessageBreakdown({ packet }) {
  const summary = getMessageTypeSummary(packet);

  return (
    <Box sx={BREAKDOWN_SX}>
      <Box sx={BREAKDOWN_HEAD_SX}>
        <Typography sx={{ ...BREAKDOWN_LABEL_SX, flex: 1 }}>Message</Typography>
        <Typography sx={BREAKDOWN_LABEL_SX}>Count</Typography>
      </Box>
      <Box sx={BREAKDOWN_LIST_SX}>
        {summary.map((row) => (
          <Box key={row.code} sx={BREAKDOWN_ITEM_SX}>
            <Typography sx={BREAKDOWN_CODE_SX} title={row.code}>{row.code}</Typography>
            <Typography sx={BREAKDOWN_COUNT_SX}>{row.count.toLocaleString('en-US')}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

const PacketTable = memo(function PacketTable({ filtered, onOpen, onSort, order, orderBy, packets }) {
  return (
    <Table size='small' stickyHeader>
      <TableHead>
        <TableRow>
          {COLUMNS.map((column) => (
            <TableCell key={column.header} sx={{ fontWeight: 'bold' }}>
              <TableSortLabel
                active={orderBy === column.header}
                direction={orderBy === column.header ? order : 'asc'}
                onClick={() => onSort(column.header)}
              >
                {column.header}
              </TableSortLabel>
            </TableCell>
          ))}
          <TableCell align='center' sx={{ fontWeight: 'bold' }}>Data</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {packets.length > 0 ? (
          packets.map((demoPacket) => (
            <TableRow key={demoPacket.sequence}>
              {COLUMNS.map((column) => {
                const value = column.selector(demoPacket);
                const hasMessages = column.header === 'Type' && demoPacket.type.heavy && (demoPacket.data?.messagePackets?.length ?? 0) > 0;

                if (!hasMessages) {
                  return <TableCell key={column.header}>{value}</TableCell>;
                }

                return (
                  <TableCell key={column.header}>
                    <Tooltip arrow slotProps={BREAKDOWN_TOOLTIP_SLOT_PROPS} title={<MessageBreakdown packet={demoPacket} />}>
                      <Box component='span' sx={TYPE_HINT_SX}>{value}</Box>
                    </Tooltip>
                  </TableCell>
                );
              })}
              <TableCell align='center'>
                <IconButton onClick={() => onOpen(demoPacket)} sx={{ padding: '3px' }}>
                  <ManageSearchIcon sx={{ fontSize: ICON_SIZE.md }} />
                </IconButton>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={COLUMNS.length + 1}>
              {filtered
                ? <EmptyState icon={SearchOffIcon} text='No packets match your filter' />
                : <EmptyState icon={InboxOutlinedIcon} text='No data' />}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
});

export default function PacketExplorer({ exampleMessageType, history }) {
  const [packet, setPacket] = useState(null);
  const [orderBy, setOrderBy] = useState('Tick');
  const [order, setOrder] = useState('desc');
  const [filter, setFilter] = useState('');

  const lowerFilter = useDeferredValue(filter).trim().toLowerCase();

  const sorted = useMemo(() => {
    const column = COLUMNS.find((item) => item.header === orderBy);
    const filtered = lowerFilter ? history.filter((demoPacket) => matchesFilter(demoPacket, lowerFilter)) : [...history];

    return filtered.sort((left, right) => {
      const comparison = compare(column.value(left), column.value(right));

      return order === 'asc' ? comparison : -comparison;
    });
  }, [history, orderBy, order, lowerFilter]);

  const stringifiedPacket = useMemo(() => packet === null ? '' : stringifyPacket(packet), [packet]);

  const handleModalClosed = () => setPacket(null);

  const handleSort = useCallback((header) => {
    if (orderBy === header) {
      setOrder((previous) => previous === 'asc' ? 'desc' : 'asc');
      return;
    }

    setOrderBy(header);
    setOrder('asc');
  }, [orderBy]);

  return (
    <Box display='flex' flexDirection='column' minHeight={0}>
      <PanelToolbar>
        <FilterField onChange={setFilter} placeholder={`Filter by packet or message type (e.g. ${exampleMessageType})`} value={filter} />
      </PanelToolbar>

      <Box flex={1} minHeight={0} overflow='auto'>
        <PacketTable filtered={lowerFilter !== ''} onOpen={setPacket} onSort={handleSort} order={order} orderBy={orderBy} packets={sorted} />
      </Box>

      {packet && (
        <DetailModal
          copyText={stringifiedPacket}
          details={[ [ 'tick', packet.tick ], [ 'seq', packet.sequence ] ]}
          onClose={handleModalClosed}
          title={packet.type.code}
        >
          <pre
            style={{
              color: TEXT_COLORS.primary,
              fontSize: FONT_SIZE.sm,
              lineHeight: 1.65,
              margin: 0
            }}
          >
            {stringifiedPacket && <HighlightedJson json={stringifiedPacket} />}
          </pre>
        </DetailModal>
      )}
    </Box>
  );
}
