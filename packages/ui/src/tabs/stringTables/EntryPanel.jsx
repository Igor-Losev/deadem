import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Box } from '@mui/material';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import { BORDER_COLORS, COLUMN_HEADER_STYLE, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme';
import { HighlightedJson } from '../utils';

import EntryDetailModal from './EntryDetailModal';
import { VALUE_COLOR_BY_KIND, getValuePreview } from './format';

const COLUMN_GAP = 10;
const ID_COLUMN_WIDTH = 44;
const COLUMN_MIN_CHARS = 6;
const COLUMN_MAX_CHARS = 64;
const COLUMN_PADDING_CHARS = 1;

function EntryRow({ entry, keyColumnStyle, onClick, style, valueColumnStyle }) {
  const preview = getValuePreview(entry.value);

  return (
    <ListRow
      onClick={onClick}
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: COLUMN_GAP,
        padding: '0 12px',
        ...style
      }}
    >
      <span style={{ color: TEXT_COLORS.tertiary, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, width: ID_COLUMN_WIDTH }}>
        {entry.id}
      </span>
      <span
        style={{
          color: TEXT_COLORS.primary,
          fontFamily: FONT_MONO,
          fontSize: FONT_SIZE.sm,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          ...keyColumnStyle
        }}
      >
        {entry.key || '—'}
      </span>
      <span
        style={{
          color: preview.kind === 'object' ? undefined : VALUE_COLOR_BY_KIND[preview.kind],
          fontFamily: FONT_MONO,
          fontSize: FONT_SIZE.sm,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          ...valueColumnStyle
        }}
      >
        {preview.kind === 'object' ? <HighlightedJson json={preview.text} /> : preview.text}
      </span>
    </ListRow>
  );
}

export default function EntryPanel({ contentVersion, table }) {
  const [filter, setFilter] = useState('');
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  const entries = useMemo(() => table.getEntries(), [table, contentVersion]);

  const keyColumnChars = useMemo(() => {
    const longest = entries.reduce((max, entry) => Math.max(max, (entry.key || '—').length), COLUMN_MIN_CHARS);

    return Math.min(longest, COLUMN_MAX_CHARS) + COLUMN_PADDING_CHARS;
  }, [entries]);

  const valueColumnChars = useMemo(() => {
    const longest = entries.reduce((max, entry) => Math.max(max, getValuePreview(entry.value).text.length), COLUMN_MIN_CHARS);

    return Math.min(longest, COLUMN_MAX_CHARS) + COLUMN_PADDING_CHARS;
  }, [entries]);

  const keyColumnStyle = { flex: `0 1 ${keyColumnChars}ch`, minWidth: `${COLUMN_MIN_CHARS}ch` };
  const valueColumnStyle = { flex: `1 1 ${valueColumnChars}ch`, minWidth: `${COLUMN_MIN_CHARS}ch` };

  const trimmedFilter = filter.trim();
  const idFilter = /^\d+$/.test(trimmedFilter) ? trimmedFilter : null;

  const filteredEntries = useMemo(() => {
    if (!trimmedFilter) {
      return entries;
    }

    if (idFilter !== null) {
      return entries.filter((entry) => String(entry.id).startsWith(idFilter));
    }

    const lower = trimmedFilter.toLowerCase();

    return entries.filter((entry) => entry.key.toLowerCase().includes(lower));
  }, [entries, trimmedFilter, idFilter]);

  const selectedEntry = selectedEntryId !== null ? table.getEntryById(selectedEntryId) : null;

  return (
    <>
      <PanelToolbar>
        <FilterField onChange={setFilter} placeholder='Filter by key or id...' value={filter} />
      </PanelToolbar>

      <Box
        alignItems='center'
        display='flex'
        gap={`${COLUMN_GAP}px`}
        sx={{
          borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
          height: 24,
          px: 1.5
        }}
      >
        <span style={{ ...COLUMN_HEADER_STYLE, width: ID_COLUMN_WIDTH }}>Slot</span>
        <span style={{ ...COLUMN_HEADER_STYLE, ...keyColumnStyle }}>Key</span>
        <span style={{ ...COLUMN_HEADER_STYLE, ...valueColumnStyle }}>Value</span>
      </Box>

      {filteredEntries.length === 0 ? (
        <EmptyState
          icon={SearchOffIcon}
          text={entries.length === 0 ? 'No entries' : 'No entries match your filter'}
        />
      ) : (
        <VirtualList
          key={trimmedFilter}
          count={filteredEntries.length}
          renderRow={(index, style) => {
            const entry = filteredEntries[index];

            return (
              <EntryRow
                key={entry.id}
                entry={entry}
                keyColumnStyle={keyColumnStyle}
                onClick={() => setSelectedEntryId(entry.id)}
                style={style}
                valueColumnStyle={valueColumnStyle}
              />
            );
          }}
        />
      )}

      {selectedEntry && (
        <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedEntryId(null)} tableCode={table.type.code} />
      )}
    </>
  );
}
