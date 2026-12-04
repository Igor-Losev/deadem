import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Box, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel, Typography } from '@mui/material';
import { Fragment, memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';

import DetailModal from '../../components/DetailModal';
import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import PanelToolbar from '../../components/PanelToolbar';
import { PACKET_HISTORY_SIZE } from '../../player/config';
import { COLORS, COUNT_BADGE_STYLE, FONT_MONO, FONT_SIZE, ICON_SIZE, LINK_BUTTON_SX, SURFACE_COLORS, TEXT_COLORS } from '../../theme';
import { MESSAGE_TARGET_TABS } from '../messageTargets';
import { TAB_LABELS } from '../tabLabels';
import { HighlightedJson, compare, jsonReplacer } from '../utils';

const COLUMNS = [
  { header: 'Sequence', value: (packet) => packet.sequence, selector: (packet) => packet.sequence },
  { header: 'Tick', value: (packet) => packet.tick, selector: (packet) => packet.tick },
  { header: 'Type', value: (packet) => packet.type.code, selector: (packet) => packet.type.code }
];

const BYTES_PREVIEW_LENGTH = 256;
const COLLAPSED_TYPE_COUNT = 3;

const ROW_SX = { cursor: 'pointer', '&.expanded > td': { borderBottom: 'unset' } };
const MESSAGES_CELL_SX = { maxWidth: 0, width: '100%' };
const MESSAGES_LINE_SX = { alignItems: 'center', display: 'flex', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, gap: 0.75, minWidth: 0 };
const MESSAGES_TEXT_SX = { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const EXPAND_BUTTON_SX = { flexShrink: 0, ml: -0.5, padding: '2px', transition: 'transform 150ms', '&[aria-expanded="true"]': { transform: 'rotate(90deg)' } };
const BREAKDOWN_CELL_SX = { backgroundColor: SURFACE_COLORS.sunken, px: 2, py: 1.25 };
const MESSAGE_COUNT_STYLE = { color: COLORS.jsonNumber };
const MESSAGE_MATCH_STYLE = { color: COLORS.accent };
const MESSAGE_MUTED_STYLE = { color: TEXT_COLORS.tertiary };

function matchesFilter(packet, lowerFilter) {
  if (packet.type.code.toLowerCase().includes(lowerFilter)) {
    return true;
  }

  const messages = packet.data?.messagePackets ?? [ ];

  return messages.some((message) => message.type.code.toLowerCase().includes(lowerFilter));
}

function previewReplacer(key, value) {
  if (value instanceof Uint8Array && value.length > BYTES_PREVIEW_LENGTH) {
    return `${jsonReplacer(key, value.subarray(0, BYTES_PREVIEW_LENGTH))} … (${value.length.toLocaleString('en-US')} bytes)`;
  }

  return jsonReplacer(key, value);
}

function stringifyPacket(packet, replacer) {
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
  }, replacer, 2);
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

const BREAKDOWN_ROWS_PER_COLUMN = 8;
const TARGET_LINK_SX = { ...LINK_BUTTON_SX, flexShrink: 0, fontSize: FONT_SIZE.xs };
const BREAKDOWN_MAX_COLUMNS = 4;

const BREAKDOWN_ITEM_SX = { alignItems: 'baseline', display: 'flex', gap: 1.25, minWidth: 0 };
const BREAKDOWN_CODE_SX = { color: 'text.primary', fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const BREAKDOWN_COUNT_SX = { color: COLORS.jsonNumber, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, fontVariantNumeric: 'tabular-nums', minWidth: '3ch', textAlign: 'right' };

function formatMessageSummary(summary) {
  return summary.map((row) => row.count > 1 ? `${row.code} ×${row.count}` : row.code).join('\n');
}

function getIsMatch(row, lowerFilter) {
  return lowerFilter !== '' && row.code.toLowerCase().includes(lowerFilter);
}

function orderByMatch(summary, lowerFilter) {
  const matched = summary.filter((row) => getIsMatch(row, lowerFilter));

  return [ ...matched, ...summary.filter((row) => !matched.includes(row)) ];
}

function getBreakdownGridSx(typeCount) {
  const columns = Math.min(BREAKDOWN_MAX_COLUMNS, Math.ceil(typeCount / BREAKDOWN_ROWS_PER_COLUMN));
  const rows = Math.ceil(typeCount / columns);

  return {
    columnGap: 5,
    display: 'grid',
    gridAutoFlow: { md: 'column' },
    gridTemplateColumns: { xs: 'minmax(0, max-content)', md: `repeat(${columns}, minmax(0, max-content))` },
    gridTemplateRows: { md: `repeat(${rows}, auto)` },
    rowGap: 0.25
  };
}

function MessageGrid({ hasDiff, onDiffOpen, onTabOpen, summary }) {
  return (
    <Box sx={getBreakdownGridSx(summary.length)}>
      {summary.map((row) => {
        const target = MESSAGE_TARGET_TABS[row.code] ?? null;

        return (
          <Box key={row.code} sx={BREAKDOWN_ITEM_SX}>
            <Typography sx={BREAKDOWN_COUNT_SX}>{row.count.toLocaleString('en-US')}</Typography>
            <Typography sx={BREAKDOWN_CODE_SX} title={row.code}>{row.code}</Typography>
            {target !== null && (
              <Box
                component='button'
                onClick={() => hasDiff ? onDiffOpen(target) : onTabOpen(target)}
                sx={TARGET_LINK_SX}
                title={hasDiff ? `Show what changed in ${TAB_LABELS[target]} at this tick` : `The engine builds ${TAB_LABELS[target]} from this message`}
                type='button'
              >
                → {TAB_LABELS[hasDiff ? 'diff' : target]}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

function MessagesCell({ expanded, lowerFilter, summary }) {
  if (summary.length === 0) {
    return <TableCell sx={MESSAGES_CELL_SX}><span style={MESSAGE_MUTED_STYLE}>—</span></TableCell>;
  }

  const visible = orderByMatch(summary, lowerFilter).slice(0, COLLAPSED_TYPE_COUNT);
  const hiddenCount = summary.length - visible.length;

  return (
    <TableCell sx={MESSAGES_CELL_SX}>
      <Box sx={MESSAGES_LINE_SX}>
        <IconButton aria-expanded={expanded} aria-label={expanded ? 'Collapse messages' : 'Expand messages'} sx={EXPAND_BUTTON_SX}>
          <KeyboardArrowRightIcon sx={{ fontSize: ICON_SIZE.md }} />
        </IconButton>
        <Box component='span' sx={MESSAGES_TEXT_SX} title={formatMessageSummary(summary)}>
          {visible.map((row, position) => (
            <Fragment key={row.code}>
              {position > 0 && <span style={MESSAGE_MUTED_STYLE}> · </span>}
              <span style={getIsMatch(row, lowerFilter) ? MESSAGE_MATCH_STYLE : undefined}>{row.code}</span>
              {row.count > 1 && <span style={MESSAGE_COUNT_STYLE}> ×{row.count}</span>}
            </Fragment>
          ))}
        </Box>
        {hiddenCount > 0 && <span style={COUNT_BADGE_STYLE}>+{hiddenCount}</span>}
      </Box>
    </TableCell>
  );
}

const PacketTable = memo(function PacketTable({ diffTick, expandedSequences, lowerFilter, onDiffOpen, onOpen, onSort, onTabOpen, onToggle, order, orderBy, packets }) {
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
          <TableCell sx={{ fontWeight: 'bold' }}>Messages</TableCell>
          <TableCell align='center' sx={{ fontWeight: 'bold' }}>Data</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {packets.length > 0 ? (
          packets.map((demoPacket) => {
            const summary = getMessageTypeSummary(demoPacket);
            const hasMessages = summary.length > 0;
            const expanded = hasMessages && expandedSequences.has(demoPacket.sequence);

            const handleInspectClicked = (event) => {
              event.stopPropagation();
              onOpen(demoPacket);
            };

            return (
              <Fragment key={demoPacket.sequence}>
                <TableRow
                  className={expanded ? 'expanded' : undefined}
                  hover={hasMessages}
                  onClick={hasMessages ? () => onToggle(demoPacket.sequence) : undefined}
                  sx={hasMessages ? ROW_SX : undefined}
                >
                  {COLUMNS.map((column) => <TableCell key={column.header}>{column.selector(demoPacket)}</TableCell>)}
                  <MessagesCell expanded={expanded} lowerFilter={lowerFilter} summary={summary} />
                  <TableCell align='center'>
                    <IconButton onClick={handleInspectClicked} sx={{ padding: '3px' }}>
                      <ManageSearchIcon sx={{ fontSize: ICON_SIZE.md }} />
                    </IconButton>
                  </TableCell>
                </TableRow>

                {expanded && (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length + 2} sx={BREAKDOWN_CELL_SX}>
                      <MessageGrid hasDiff={demoPacket.tick === diffTick} onDiffOpen={onDiffOpen} onTabOpen={onTabOpen} summary={summary} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })
        ) : (
          <TableRow>
            <TableCell colSpan={COLUMNS.length + 2}>
              {lowerFilter !== ''
                ? <EmptyState icon={SearchOffIcon} text={`None of the last ${PACKET_HISTORY_SIZE} packets match your filter`} />
                : <EmptyState icon={InboxOutlinedIcon} text='No data' />}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
});

export default function PacketExplorer({ diffTick, exampleMessageType, filterRequest, history, onDiffOpen, onTabOpen }) {
  const [packet, setPacket] = useState(null);
  const [orderBy, setOrderBy] = useState('Sequence');
  const [order, setOrder] = useState('desc');
  const [filter, setFilter] = useState('');
  const [expandedSequences, setExpandedSequences] = useState(() => new Set());

  const lowerFilter = useDeferredValue(filter).trim().toLowerCase();

  useEffect(() => {
    if (filterRequest !== null) {
      setFilter(filterRequest.filter);
    }
  }, [filterRequest]);

  const sorted = useMemo(() => {
    const column = COLUMNS.find((item) => item.header === orderBy);
    const filtered = lowerFilter ? history.filter((demoPacket) => matchesFilter(demoPacket, lowerFilter)) : [...history];

    return filtered.sort((left, right) => {
      const comparison = compare(column.value(left), column.value(right));

      return order === 'asc' ? comparison : -comparison;
    });
  }, [history, orderBy, order, lowerFilter]);

  const packetJson = useMemo(() => packet === null ? '' : stringifyPacket(packet, jsonReplacer), [packet]);
  const packetPreview = useMemo(() => packet === null ? '' : stringifyPacket(packet, previewReplacer), [packet]);

  const handleModalClosed = () => setPacket(null);

  const handleToggle = useCallback((sequence) => {
    setExpandedSequences((current) => {
      const next = new Set(current);

      if (next.has(sequence)) {
        next.delete(sequence);
      } else {
        next.add(sequence);
      }

      return next;
    });
  }, []);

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
        <PacketTable
          diffTick={diffTick}
          expandedSequences={expandedSequences}
          lowerFilter={lowerFilter}
          onDiffOpen={onDiffOpen}
          onOpen={setPacket}
          onSort={handleSort}
          onTabOpen={onTabOpen}
          onToggle={handleToggle}
          order={order}
          orderBy={orderBy}
          packets={sorted}
        />
      </Box>

      {packet && (
        <DetailModal
          copyText={packetJson}
          details={[ [ 'tick', packet.tick ], [ 'seq', packet.sequence ] ]}
          onClose={handleModalClosed}
          title={packet.type.code}
        >
          <pre
            style={{
              color: TEXT_COLORS.primary,
              fontSize: FONT_SIZE.sm,
              lineHeight: 1.65,
              margin: 0,
              overflowWrap: 'anywhere',
              whiteSpace: 'pre-wrap'
            }}
          >
            <HighlightedJson json={packetPreview} />
          </pre>
        </DetailModal>
      )}
    </Box>
  );
}
