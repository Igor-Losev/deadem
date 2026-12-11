import { mdiEye } from '@mdi/js';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';

import ListRow from '../../components/ListRow';
import VirtualList from '../../components/VirtualList';
import * as shared from '../../theme/shared.styles';
import { COLORS, FONT_MONO, FONT_SIZE, TEXT_COLORS } from '../../theme/tokens';
import { formatValue, getValueKind } from '../values';

function WatchButton({ onClick, watched }) {
  return (
    <button onClick={onClick} style={watched ? styles.watchedButton : styles.watchButton} title={watched ? 'Remove from Watchlist' : 'Add to Watchlist'} type='button'>
      <svg fill='currentColor' height='14' viewBox='0 0 24 24' width='14'><path d={mdiEye} /></svg>
    </button>
  );
}

function FieldValue({ field: { linked, value }, onEntityOpen }) {
  if (linked) {
    return <span onClick={() => onEntityOpen(value)} style={shared.entityLink} title='Open entity'>{value}</span>;
  }

  const kind = getValueKind(value);

  return <span style={shared.value[kind]}>{kind === 'empty' ? '—' : formatValue(value)}</span>;
}

export default function FieldList({ changedKeys, entity, fields, onEntityOpen, onWatchToggle, watchedFields }) {
  const { class: { name: className }, handle, index: entityIndex } = entity;

  const watchedIds = new Set(watchedFields.map(({ id }) => id));

  const renderField = (index, style) => {
    const field = fields[index];
    const { key, type } = field;
    const id = `${handle}:${key}`;
    const changed = changedKeys.has(key);
    const watched = watchedIds.has(id);

    return (
      <ListRow key={key} selected={watched} style={{ ...style, ...changed ? styles.changedRow : styles.row }}>
        <WatchButton onClick={() => onWatchToggle({ className, handle, id, index: entityIndex, key })} watched={watched} />
        <span style={changed ? styles.changedKey : styles.key}>{key}</span>
        <span style={shared.typeBadge}>{type}</span>
        <span style={styles.value}><FieldValue field={field} onEntityOpen={onEntityOpen} /></span>
      </ListRow>
    );
  };

  return (
    <Box sx={styles.list}>
      <VirtualList count={fields.length} renderRow={renderField} />
    </Box>
  );
}

const WATCH_BUTTON_WIDTH = 28;

const baseRow = { alignItems: 'baseline', fontFamily: 'inherit', gap: 6, lineHeight: '22px', padding: `2px 12px 2px ${WATCH_BUTTON_WIDTH}px` };

const baseWatchButton = {
  alignItems: 'center',
  background: 'none',
  border: 0,
  color: TEXT_COLORS.tertiary,
  cursor: 'pointer',
  display: 'flex',
  height: '100%',
  left: 0,
  padding: '0 0 0 8px',
  position: 'absolute',
  top: 0,
  width: WATCH_BUTTON_WIDTH
};

const baseKey = { color: TEXT_COLORS.secondary, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };

const styles = {
  list: {
    display: 'flex',
    flex: 1,
    minHeight: 0,
    '& .list-row:not(:hover, .list-row-selected) > button': { visibility: 'hidden' }
  },

  row: baseRow,
  changedRow: { ...baseRow, backgroundColor: alpha(COLORS.changed, 0.08), boxShadow: `inset 2px 0 0 ${COLORS.changed}` },

  watchButton: baseWatchButton,

  watchedButton: { ...baseWatchButton, color: COLORS.accent },

  key: baseKey,
  changedKey: { ...baseKey, color: COLORS.changed },
  value: { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0 }
};
