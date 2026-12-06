import { useState } from 'react';

import ListRow from '../../components/ListRow';
import * as shared from '../../theme/shared.styles';
import { BORDER_COLORS, COLORS, FONT_SIZE, TEXT_COLORS } from '../../theme/tokens';

function Chevron({ open }) {
  return (
    <svg height='16' style={open ? styles.openChevron : styles.chevron} viewBox='0 0 16 16' width='16'>
      <path d='M6 3.5L10.5 8 6 12.5' />
    </svg>
  );
}

function EntityRow({ entity, number, onClick, selected }) {
  return (
    <ListRow onClick={onClick} selected={selected} style={styles.entityRow}>
      <span style={entity.active ? styles.activeDot : styles.dot} />
      <span style={styles.label}>#{number}</span>
      <span>index=<span style={shared.value.number}>{entity.index}</span></span>
      <span style={styles.label}>serial=<span style={styles.value}>{entity.serial}</span></span>
      <span style={styles.label}>handle=<span style={styles.value}>{entity.handle}</span></span>
    </ListRow>
  );
}

/**
 * A search by id opens the classes with one match. It does not affect the classes that were opened without it.
 */
export default function EntityTree({ groups, onSelect, query, selectedHandle }) {
  const [ toggledKeys, setToggledKeys ] = useState([ ]);

  const searchedId = query.getIsId() ? query.text : '';

  const toggle = (key) => setToggledKeys(toggledKeys.includes(key) ? toggledKeys.filter((toggled) => toggled !== key) : [ ...toggledKeys, key ]);

  return groups.map(({ entities, id, name }) => {
    const key = `${searchedId}:${id}`;
    const openedBySearch = searchedId !== '' && entities.length === 1;
    const open = openedBySearch !== toggledKeys.includes(key);

    return (
      <div key={id}>
        <ListRow onClick={() => toggle(key)} style={styles.row}>
          <Chevron open={open} />
          <span style={styles.className}>{name}</span>
          <span style={styles.classId}>id {id}</span>
          <span style={shared.badge}>{entities.length}</span>
        </ListRow>

        {open && (
          <div style={styles.entities}>
            {entities.map((entity, index) => (
              <EntityRow
                entity={entity}
                key={entity.handle}
                number={index + 1}
                onClick={() => onSelect(entity.handle)}
                selected={entity.handle === selectedHandle}
              />
            ))}
          </div>
        )}
      </div>
    );
  });
}

const baseRow = {
  alignItems: 'center',
  display: 'flex',
  fontSize: FONT_SIZE.md,
  gap: 6,
  lineHeight: '24px',
  padding: '3px 8px',
  userSelect: 'none'
};

const baseChevron = {
  fill: 'none',
  flexShrink: 0,
  stroke: TEXT_COLORS.tertiary,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.5,
  transition: 'transform 0.15s'
};
const baseDot = { backgroundColor: BORDER_COLORS.strong, borderRadius: '50%', flexShrink: 0, height: 7, width: 7 };

const styles = {
  row: baseRow,

  chevron: baseChevron,

  openChevron: { ...baseChevron, transform: 'rotate(90deg)' },
  className: { color: COLORS.entityClass, fontWeight: 600 },
  classId: { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm },
  entities: { borderLeft: `1px dashed ${BORDER_COLORS.strong}`, marginLeft: 15 },
  entityRow: { ...baseRow, paddingLeft: 16 },
  dot: baseDot,
  activeDot: { ...baseDot, backgroundColor: COLORS.success },
  label: { color: TEXT_COLORS.tertiary },
  value: { color: TEXT_COLORS.secondary }
};
