import CategoryIcon from '@mui/icons-material/Category';
import DataObjectIcon from '@mui/icons-material/DataObject';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import EmptyState from '../../components/EmptyState';
import FilterField from '../../components/FilterField';
import SplitPanel from '../SplitPanel';

import { buildTypedFields, getEntityId, groupEntities, matchesNumericFilter, stringifyEntity } from './entities';
import EntityDetails from './EntityDetails';
import EntityTree from './EntityTree';

const NO_CHANGED_FIELDS = new Set();

function getChangedFieldNames(entityDiff, entity) {
  const names = new Set();

  for (const event of entityDiff.events) {
    if (event.operation !== 'UPDATE' || event.handle !== entity.handle) {
      continue;
    }

    for (const field of event.fields) {
      names.add(field.name);
    }
  }

  return names;
}

export default function EntityExplorer({ demo, contentVersion, entityDiff, onEntityOpen, onWatchToggle, openRequest, watchedFields }) {
  const [selectedEntityId, setSelectedEntityId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState('');

  const handledOpenRequestRef = useRef(openRequest);

  const entityContainers = useMemo(
    () => groupEntities(demo ? demo.getEntities() : []),
    [demo, contentVersion]
  );

  const selectedEntity = selectedEntityId !== null
    ? entityContainers.byId.get(selectedEntityId) ?? null
    : null;

  const typedFields = useMemo(
    () => selectedEntity === null ? [] : buildTypedFields(demo, selectedEntity),
    [selectedEntity, contentVersion]
  );

  const changedFieldNames = useMemo(
    () => selectedEntity === null ? NO_CHANGED_FIELDS : getChangedFieldNames(entityDiff, selectedEntity),
    [selectedEntity, entityDiff]
  );

  const watchedKeys = useMemo(
    () => new Set(watchedFields.filter(({ handle }) => handle === selectedEntity?.handle).map(({ key }) => key)),
    [watchedFields, selectedEntity]
  );

  const handleWatchToggled = (key) => {
    const { class: { name: className }, handle, index } = selectedEntity;

    onWatchToggle({ className, handle, id: `${handle}:${key}`, index, key });
  };

  const handleEntityClick = (entityId) => {
    if (!entityContainers.byId.has(entityId)) {
      return;
    }

    setSelectedEntityId(entityId);
    setCopied(false);
  };

  const openEntity = (handle) => {
    const entity = demo?.getEntityByHandle(handle) ?? null;

    if (entity === null) {
      return;
    }

    setFilter(String(handle));
    setSelectedEntityId(getEntityId(entity));
    setCopied(false);
  };

  useEffect(() => {
    if (openRequest === null || openRequest === handledOpenRequestRef.current) {
      return;
    }

    handledOpenRequestRef.current = openRequest;
    openEntity(openRequest.handle);
  }, [openRequest]);

  const handleCopyClicked = useCallback(() => {
    if (selectedEntity === null) {
      return;
    }

    navigator.clipboard.writeText(stringifyEntity(selectedEntity)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [selectedEntity]);

  const entityClasses = useMemo(() => {
    const classes = Array.from(entityContainers.byClass.keys());

    classes.sort((left, right) => left.name.localeCompare(right.name));

    return classes;
  }, [entityContainers]);

  const trimmedFilter = filter.trim();
  const numericFilter = /^\d+$/.test(trimmedFilter) ? trimmedFilter : null;

  const filteredClasses = useMemo(() => {
    if (!trimmedFilter) {
      return entityClasses;
    }

    if (numericFilter !== null) {
      return entityClasses.filter((entityClass) =>
        entityContainers.byClass.get(entityClass).some((entity) => matchesNumericFilter(entity, numericFilter)));
    }

    const lower = trimmedFilter.toLowerCase();

    return entityClasses.filter((entityClass) => entityClass.name.toLowerCase().includes(lower));
  }, [entityClasses, entityContainers, trimmedFilter, numericFilter]);

  if (entityClasses.length === 0) {
    return <EmptyState icon={CategoryIcon} text='No entities at this tick. Press Play or move the timeline forward.' />;
  }

  return (
    <SplitPanel
      list={filteredClasses.length > 0 ? (
        <EntityTree
          entityClasses={filteredClasses}
          entityContainers={entityContainers}
          numericFilter={numericFilter}
          onEntityClick={handleEntityClick}
          selectedEntityId={selectedEntityId}
        />
      ) : <EmptyState icon={SearchOffIcon} text='No classes match your filter' />}
      toolbar={<FilterField icon={CategoryIcon} onChange={setFilter} placeholder='Filter by class, index or handle...' value={filter} />}
    >
      {selectedEntity ? (
        <EntityDetails
          changedFieldNames={changedFieldNames}
          entity={selectedEntity}
          typedFields={typedFields}
          copied={copied}
          onCopy={handleCopyClicked}
          onHandleClick={onEntityOpen}
          onWatchToggle={handleWatchToggled}
          watchedKeys={watchedKeys}
        />
      ) : <EmptyState icon={DataObjectIcon} text='Select an entity to view properties' />}
    </SplitPanel>
  );
}
