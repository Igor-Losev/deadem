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
import * as shared from '../../shared.styles';
import compare from '../compare';
import HighlightedJson from '../HighlightedJson';
import jsonReplacer from '../jsonReplacer';
import { MESSAGE_TARGET_TABS } from '../messageTargets';
import { TAB_LABELS } from '../tabLabels';

import * as styles from './PacketExplorer.styles';

const COLUMNS = [
  { header: 'Sequence', value: (packet) => packet.sequence, selector: (packet) => packet.sequence },
  { header: 'Tick', value: (packet) => packet.tick, selector: (packet) => packet.tick },
  { header: 'Type', value: (packet) => packet.type.code, selector: (packet) => packet.type.code }
];

const BYTES_PREVIEW_LENGTH = 256;
const COLLAPSED_TYPE_COUNT = 3;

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

function MessageGrid({ hasDiff, onDiffOpen, onTabOpen, summary }) {
  return (
    <Box sx={styles.getBreakdown(summary.length)}>
      {summary.map((row) => {
        const target = MESSAGE_TARGET_TABS[row.code] ?? null;

        return (
          <Box key={row.code} sx={styles.message}>
            <Typography sx={styles.messageCount}>{row.count.toLocaleString('en-US')}</Typography>
            <Typography noWrap sx={styles.messageCode} title={row.code}>{row.code}</Typography>
            {target !== null && (
              <Box
                component='button'
                onClick={() => hasDiff ? onDiffOpen(target) : onTabOpen(target)}
                sx={styles.targetLink}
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
    return <TableCell sx={styles.messagesCell}><span style={shared.value.empty}>—</span></TableCell>;
  }

  const visible = orderByMatch(summary, lowerFilter).slice(0, COLLAPSED_TYPE_COUNT);
  const hiddenCount = summary.length - visible.length;

  return (
    <TableCell sx={styles.messagesCell}>
      <Box sx={styles.messages}>
        <IconButton aria-expanded={expanded} aria-label={expanded ? 'Collapse messages' : 'Expand messages'} sx={styles.expandButton}>
          <KeyboardArrowRightIcon fontSize='small' />
        </IconButton>
        <Box component='span' sx={shared.ellipsis} title={formatMessageSummary(summary)}>
          {visible.map((row, position) => (
            <Fragment key={row.code}>
              {position > 0 && <span style={shared.value.empty}> · </span>}
              <span style={getIsMatch(row, lowerFilter) ? styles.match : undefined}>{row.code}</span>
              {row.count > 1 && <span style={shared.value.number}> ×{row.count}</span>}
            </Fragment>
          ))}
        </Box>
        {hiddenCount > 0 && <span style={shared.badge}>+{hiddenCount}</span>}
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
            <TableCell key={column.header}>
              <TableSortLabel
                active={orderBy === column.header}
                direction={orderBy === column.header ? order : 'asc'}
                onClick={() => onSort(column.header)}
              >
                {column.header}
              </TableSortLabel>
            </TableCell>
          ))}
          <TableCell>Messages</TableCell>
          <TableCell align='center'>Data</TableCell>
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
                  sx={hasMessages ? styles.row : undefined}
                >
                  {COLUMNS.map((column) => <TableCell key={column.header}>{column.selector(demoPacket)}</TableCell>)}
                  <MessagesCell expanded={expanded} lowerFilter={lowerFilter} summary={summary} />
                  <TableCell align='center'>
                    <IconButton onClick={handleInspectClicked} sx={styles.inspectButton}>
                      <ManageSearchIcon fontSize='small' />
                    </IconButton>
                  </TableCell>
                </TableRow>

                {expanded && (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length + 2} sx={styles.breakdownCell}>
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
          <pre style={styles.packetJson}><HighlightedJson json={packetPreview} /></pre>
        </DetailModal>
      )}
    </Box>
  );
}
