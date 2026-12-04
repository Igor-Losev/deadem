import { useEffect, useState } from 'react';

import ListRow from '../../components/ListRow';
import * as shared from '../../shared.styles';

import { getEntityId, matchesNumericFilter } from './entities';
import * as styles from './EntityTree.styles';

function ChevronIcon({ open }) {
  return (
    <svg height='16' style={open ? styles.openChevron : styles.chevron} viewBox='0 0 16 16' width='16'>
      <path d='M6 3.5L10.5 8 6 12.5' />
    </svg>
  );
}

function EntityRow({ entity, index, isSelected, onClick }) {
  return (
    <ListRow onClick={onClick} selected={isSelected} style={styles.entityRow}>
      <span style={entity.active ? styles.activeDot : styles.dot} />
      <span style={styles.label}>#{index + 1}</span>
      <span>index=<span style={shared.value.number}>{entity.index}</span></span>
      <span style={styles.label}>serial=<span style={styles.value}>{entity.serial}</span></span>
      <span style={styles.label}>handle=<span style={styles.value}>{entity.handle}</span></span>
    </ListRow>
  );
}

export default function EntityTree({ entityClasses, entityContainers, numericFilter = null, onEntityClick, selectedEntityId }) {
  const [expanded, setExpanded] = useState(new Set());
  const [filterToggled, setFilterToggled] = useState(new Set());

  const isFiltering = numericFilter !== null;

  useEffect(() => {
    setFilterToggled(new Set());
  }, [numericFilter]);

  const toggleExpand = (classId) => {
    const setState = isFiltering ? setFilterToggled : setExpanded;

    setState((previous) => {
      const next = new Set(previous);

      if (next.has(classId)) {
        next.delete(classId);
      } else {
        next.add(classId);
      }

      return next;
    });
  };

  return (
    <div>
      {entityClasses.map((entityClass) => {
        const allEntities = entityContainers.byClass.get(entityClass);

        const entities = numericFilter !== null
          ? allEntities.filter((entity) => matchesNumericFilter(entity, numericFilter))
          : allEntities;
        const classId = entityClass.id;
        const isExpanded = isFiltering
          ? (entities.length === 1) !== filterToggled.has(classId)
          : expanded.has(classId);

        return (
          <div key={classId}>
            <ListRow onClick={() => toggleExpand(classId)} style={styles.row}>
              <ChevronIcon open={isExpanded} />
              <span style={styles.className}>{entityClass.name}</span>
              <span style={styles.classId}>id {classId}</span>
              <span style={shared.badge}>{entities.length}</span>
            </ListRow>

            {isExpanded && (
              <div style={styles.entities}>
                {entities.map((entity, entityIndex) => {
                  const entityId = getEntityId(entity);

                  return (
                    <EntityRow
                      key={entityId}
                      entity={entity}
                      index={entityIndex}
                      isSelected={entityId === selectedEntityId}
                      onClick={() => onEntityClick(entityId)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
