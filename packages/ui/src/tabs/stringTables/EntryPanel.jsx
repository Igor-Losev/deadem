import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Box } from '@mui/material';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import * as shared from '../../shared.styles';
import HighlightedJson from '../HighlightedJson';

import EntryDetailModal from './EntryDetailModal';
import * as styles from './EntryPanel.styles';
import { getValuePreview } from './format';

const COLUMN_MIN_CHARS = 6;
const COLUMN_MAX_CHARS = 64;
const COLUMN_PADDING_CHARS = 1;

function EntryRow({ entry, keyStyle, onClick, style, valueStyle }) {
  const { kind, text } = getValuePreview(entry.value);

  return (
    <ListRow onClick={onClick} style={style}>
      <span style={styles.slot}>{entry.id}</span>
      <span style={keyStyle}>{entry.key || '—'}</span>
      <span style={{ ...valueStyle, ...shared.value[kind] }}>{kind === 'object' ? <HighlightedJson json={text} /> : text}</span>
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

  const keyStyle = styles.getKey(keyColumnChars, COLUMN_MIN_CHARS);
  const valueStyle = styles.getValue(valueColumnChars, COLUMN_MIN_CHARS);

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

      <Box sx={shared.columnHeaders}>
        <span style={styles.slot}>Slot</span>
        <span style={keyStyle}>Key</span>
        <span style={valueStyle}>Value</span>
      </Box>

      {filteredEntries.length === 0 ? (
        <EmptyState icon={SearchOffIcon} text={entries.length === 0 ? 'No entries' : 'No entries match your filter'} />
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
                keyStyle={keyStyle}
                onClick={() => setSelectedEntryId(entry.id)}
                style={style}
                valueStyle={valueStyle}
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
