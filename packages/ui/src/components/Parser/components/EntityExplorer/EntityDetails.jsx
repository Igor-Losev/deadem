import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import { Box, Chip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useMemo, useState } from 'react';

import ActionButton from './../ActionButton';
import FilterField from './../FilterField';
import ListRow from './../ListRow';
import PanelToolbar from './../PanelToolbar';

import { COLORS, ENTITY_LINK_STYLE, FONT_MONO, FONT_SIZE, TEXT_COLORS, TYPE_BADGE_STYLE } from './../../theme';
import { jsonReplacer } from './../../utils';

import { isHandleField } from './entities';

const ROW_STYLE = {
  alignItems: 'baseline',
  display: 'flex',
  gap: 6,
  lineHeight: '22px',
  padding: '2px 12px',
  whiteSpace: 'nowrap'
};
const KEY_STYLE = { color: TEXT_COLORS.secondary, flexShrink: 0, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, whiteSpace: 'nowrap' };
const CHANGED_ROW_STYLE = { ...ROW_STYLE, backgroundColor: alpha(COLORS.changed, 0.08), boxShadow: `inset 2px 0 0 ${COLORS.changed}` };
const CHANGED_KEY_STYLE = { ...KEY_STYLE, color: COLORS.changed };
const VALUE_STYLE = { flex: 1, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, minWidth: 0, whiteSpace: 'nowrap' };
const CHANGED_CHIP_SX = {
  borderColor: alpha(COLORS.changed, 0.5),
  color: COLORS.changed,
  flexShrink: 0,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  height: 22,
  '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.08) }
};
const CHANGED_CHIP_ACTIVE_SX = {
  ...CHANGED_CHIP_SX,
  backgroundColor: alpha(COLORS.changed, 0.16),
  '&.MuiChip-clickable:hover': { backgroundColor: alpha(COLORS.changed, 0.22) }
};

function formatValue(value) {
  if (value === null || value === undefined) {
    return <span style={{ color: TEXT_COLORS.tertiary }}>—</span>;
  }

  if (typeof value === 'bigint') {
    return <span style={{ color: COLORS.jsonNumber }}>{value.toString()}n</span>;
  }

  if (typeof value === 'boolean') {
    return <span style={{ color: COLORS.jsonBoolean }}>{String(value)}</span>;
  }

  if (typeof value === 'number') {
    return <span style={{ color: COLORS.jsonNumber, fontVariantNumeric: 'tabular-nums' }}>{String(value)}</span>;
  }

  if (typeof value === 'string') {
    if (value === '') {
      return <span style={{ color: TEXT_COLORS.tertiary }}>—</span>;
    }

    return <span style={{ color: COLORS.jsonString }}>{value}</span>;
  }

  if (Array.isArray(value) || ArrayBuffer.isView(value)) {
    const items = Array.isArray(value) ? value : Array.from(value);

    return (
      <span style={{ color: COLORS.jsonNumber }}>
        [{items.map((item, i) => (
          <span key={i}>
            {i > 0 && ', '}
            {typeof item === 'bigint' ? `${item.toString()}n` : typeof item === 'string' ? `"${item}"` : String(item)}
          </span>
        ))}]
      </span>
    );
  }

  return (
    <span style={{ color: TEXT_COLORS.secondary }}>
      {JSON.stringify(value, jsonReplacer)}
    </span>
  );
}

export default function EntityDetails({ changedFieldNames, entity, typedFields, copied, onCopy, onHandleClick }) {
  const [sortAlpha, setSortAlpha] = useState(false);
  const [filter, setFilter] = useState('');
  const [changedOnly, setChangedOnly] = useState(false);

  const trimmedFilter = filter.trim();
  const showChangedOnly = changedOnly && changedFieldNames.size > 0;

  const fields = useMemo(() => {
    let result = typedFields;

    if (trimmedFilter) {
      const lower = trimmedFilter.toLowerCase();

      result = typedFields.filter((field) => field.key.toLowerCase().includes(lower));
    }

    if (showChangedOnly) {
      result = result.filter((field) => changedFieldNames.has(field.key));
    }

    if (sortAlpha) {
      result = [...result].sort((left, right) => left.key.localeCompare(right.key));
    }

    return result;
  }, [typedFields, sortAlpha, trimmedFilter, showChangedOnly, changedFieldNames]);

  return (
    <>
      <PanelToolbar>
        <Box alignItems='baseline' display='flex' flex={1} gap={0.75} minWidth={0}>
          <Typography fontSize={FONT_SIZE.md} fontWeight={600} noWrap title={entity.class.name}>
            {entity.class.name}
          </Typography>
          <Typography color='text.tertiary' flexShrink={0} fontSize={FONT_SIZE.md}>
            index={entity.index}
          </Typography>
        </Box>
        {changedFieldNames.size > 0 && (
          <Chip
            label={`${changedFieldNames.size.toLocaleString('en-US')} changed`}
            onClick={() => setChangedOnly((value) => !value)}
            size='small'
            sx={showChangedOnly ? CHANGED_CHIP_ACTIVE_SX : CHANGED_CHIP_SX}
            title={showChangedOnly ? 'Show all fields' : 'Show only fields changed at this tick'}
            variant='outlined'
          />
        )}
        <Typography color='text.tertiary' flexShrink={0} fontSize={FONT_SIZE.sm}>
          {trimmedFilter || showChangedOnly ? `${fields.length.toLocaleString('en-US')} / ${typedFields.length.toLocaleString('en-US')} fields` : `${fields.length.toLocaleString('en-US')} fields`}
        </Typography>
        <ActionButton
          active={sortAlpha}
          icon={SortByAlphaIcon}
          onClick={() => setSortAlpha((value) => !value)}
          title={sortAlpha ? 'Natural order' : 'Sort alphabetically'}
        />
        <ActionButton icon={ContentCopyIcon} onClick={onCopy} title={copied ? 'Copied!' : 'Copy JSON'} />
      </PanelToolbar>
      <PanelToolbar>
        <FilterField onChange={setFilter} placeholder='Filter fields...' value={filter} />
      </PanelToolbar>

      <Box flex={1} overflow='auto'>
        {fields.map((field) => {
          const changed = changedFieldNames.has(field.key);

          const value = isHandleField(field) ? (
            <span
              onClick={() => onHandleClick(field.value)}
              style={ENTITY_LINK_STYLE}
              title='Open entity'
            >
              {String(field.value)}
            </span>
          ) : formatValue(field.value);

          return (
            <ListRow key={field.key} style={changed ? CHANGED_ROW_STYLE : ROW_STYLE}>
              <span style={changed ? CHANGED_KEY_STYLE : KEY_STYLE}>
                {field.key}
              </span>
              <span style={TYPE_BADGE_STYLE}>
                {field.type ?? '?'}
              </span>
              <span style={VALUE_STYLE}>
                {value}
              </span>
            </ListRow>
          );
        })}
      </Box>
    </>
  );
}
