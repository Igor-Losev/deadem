import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import { Box, Chip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';

import ActionButton from '../../components/ActionButton';
import FilterField from '../../components/FilterField';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import * as shared from '../../shared.styles';
import jsonReplacer from '../jsonReplacer';

import * as styles from './EntityDetails.styles';

function formatItem(item) {
  if (typeof item === 'bigint') {
    return `${item}n`;
  }

  return typeof item === 'string' ? `"${item}"` : String(item);
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return <span style={shared.value.empty}>—</span>;
  }

  if (typeof value === 'string') {
    return <span style={shared.value.string}>{value}</span>;
  }

  if (typeof value === 'boolean') {
    return <span style={shared.value.boolean}>{String(value)}</span>;
  }

  if (typeof value === 'number' || typeof value === 'bigint') {
    return <span style={shared.value.number}>{formatItem(value)}</span>;
  }

  if (Array.isArray(value) || ArrayBuffer.isView(value)) {
    return <span style={shared.value.number}>[{Array.from(value, formatItem).join(', ')}]</span>;
  }

  return JSON.stringify(value, jsonReplacer);
}

export default function EntityDetails({ changedFieldNames, entity, typedFields, copied, onCopy, onHandleClick, onWatchToggle, watchedKeys }) {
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

  const handleFieldsClicked = ({ clientX, currentTarget, target }) => {
    const position = [ ...currentTarget.children ].indexOf(target);

    if (position !== -1 && clientX < target.getBoundingClientRect().left + styles.EYE_AREA_WIDTH) {
      onWatchToggle(fields[position].key);
    }
  };

  return (
    <>
      <PanelToolbar>
        <Box sx={styles.heading}>
          <Typography noWrap sx={shared.panelTitle} title={entity.class.name}>{entity.class.name}</Typography>
          <Box sx={styles.index}>index={entity.index}</Box>
        </Box>
        {changedFieldNames.size > 0 && (
          <Chip
            label={`${changedFieldNames.size.toLocaleString('en-US')} changed`}
            onClick={() => setChangedOnly((value) => !value)}
            size='small'
            sx={showChangedOnly ? styles.changedChipActive : styles.changedChip}
            title={showChangedOnly ? 'Show all fields' : 'Show only fields changed at this tick'}
            variant='outlined'
          />
        )}
        <Box sx={styles.count}>
          {trimmedFilter || showChangedOnly ? `${fields.length.toLocaleString('en-US')} / ${typedFields.length.toLocaleString('en-US')} fields` : `${fields.length.toLocaleString('en-US')} fields`}
        </Box>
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

      <Box onClick={handleFieldsClicked} sx={styles.fields}>
        {fields.map((field) => {
          const changed = changedFieldNames.has(field.key);

          const value = field.linked ? (
            <span
              onClick={() => onHandleClick(field.value)}
              style={shared.entityLink}
              title='Open entity'
            >
              {String(field.value)}
            </span>
          ) : formatValue(field.value);

          return (
            <ListRow key={field.key} selected={watchedKeys.has(field.key)} style={changed ? styles.changedRow : styles.row}>
              <span style={changed ? styles.changedKey : styles.key}>
                {field.key}
              </span>
              <span style={shared.typeBadge}>
                {field.type ?? '?'}
              </span>
              <span style={styles.value}>
                {value}
              </span>
            </ListRow>
          );
        })}
      </Box>
    </>
  );
}
