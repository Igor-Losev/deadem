import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Box } from '@mui/material';
import { useMemo, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import HighlightedJson from '../../components/HighlightedJson';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import * as shared from '../../theme/shared.styles';
import { TEXT_COLORS } from '../../theme/tokens';
import EntryDetailModal from '../EntryDetailModal';
import Query from '../Query';
import { getValuePreview } from '../values';

function getLongest(texts) {
  return texts.reduce((longest, { length }) => Math.max(longest, length), 0);
}

function EntryRow({ entry: { id, key, value }, keyStyle, onClick, style, valueStyle }) {
  const { kind, text } = getValuePreview(value);

  return (
    <ListRow onClick={onClick} style={style}>
      <span style={styles.slot}>{id}</span>
      <span style={keyStyle}>{key || '—'}</span>
      <span style={{ ...valueStyle, ...shared.value[kind] }}>{kind === 'object' ? <HighlightedJson json={text} /> : text}</span>
    </ListRow>
  );
}

export default function EntryPanel({ contentVersion, table }) {
  const [ filter, setFilter ] = useState('');
  const [ selectedId, setSelectedId ] = useState(null);

  const entries = useMemo(() => table.getEntries(), [ contentVersion, table ]);
  const keyStyle = useMemo(() => styles.getKey(getLongest(entries.map(({ key }) => key))), [ entries ]);
  const valueStyle = useMemo(() => styles.getValue(getLongest(entries.map(({ value }) => getValuePreview(value).text))), [ entries ]);

  const query = useMemo(() => new Query(filter), [ filter ]);
  const visibleEntries = useMemo(() => entries.filter(({ id, key }) => query.matches(key, id)), [ entries, query ]);

  const selectedEntry = selectedId === null ? null : table.getEntryById(selectedId);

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

      {visibleEntries.length === 0 ? (
        <EmptyState icon={SearchOffIcon} text={entries.length === 0 ? 'No entries' : 'No entries match your filter'} />
      ) : (
        <VirtualList
          count={visibleEntries.length}
          key={query.text}
          renderRow={(index, style) => {
            const entry = visibleEntries[index];

            return <EntryRow entry={entry} key={entry.id} keyStyle={keyStyle} onClick={() => setSelectedId(entry.id)} style={style} valueStyle={valueStyle} />;
          }}
        />
      )}

      {selectedEntry !== null && <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedId(null)} tableCode={table.type.code} />}
    </>
  );
}

const COLUMN_MIN_LENGTH = 6;
const COLUMN_MAX_LENGTH = 64;

const getWidth = (textLength) => `${Math.min(Math.max(textLength, COLUMN_MIN_LENGTH), COLUMN_MAX_LENGTH) + 1}ch`;

const baseColumn = { ...shared.ellipsis, minWidth: `${COLUMN_MIN_LENGTH}ch` };

const styles = {
  slot: { color: TEXT_COLORS.tertiary, flexShrink: 0, width: 44 },
  getKey: (textLength) => ({ ...baseColumn, flex: `0 1 ${getWidth(textLength)}` }),
  getValue: (textLength) => ({ ...baseColumn, flex: `1 1 ${getWidth(textLength)}` })
};
