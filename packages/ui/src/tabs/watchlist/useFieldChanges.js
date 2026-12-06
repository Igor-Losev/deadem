import { useEffect, useState } from 'react';

export const NO_CHANGES = { complete: false, progress: 0, ticks: [ ], values: [ ] };

/**
 * A new search repeats the changes that are already known, they are skipped.
 */
function appendChanges({ ticks, values }, part) {
  const known = ticks.length - part.start;

  return {
    complete: part.complete,
    progress: part.progress,
    ticks: ticks.concat(part.ticks.slice(known)),
    values: values.concat(part.values.slice(known))
  };
}

/**
 * Opening the tab starts one search for the changes of all new fields. It goes on after the tab is closed.
 */
export default function useFieldChanges({ blob, game, player }, fields, active) {
  const [ changes, setChanges ] = useState({});
  const [ openedFields, setOpenedFields ] = useState([ ]);

  const newFields = fields.filter((field) => openedFields.includes(field) && !changes[field.id]?.complete);
  const newFieldIds = newFields.map(({ id }) => id).join();

  useEffect(() => {
    setChanges((current) => Object.fromEntries(Object.entries(current).filter(([ key ]) => fields.some(({ id }) => id === key))));
  }, [ fields ]);

  useEffect(() => {
    if (active) {
      setOpenedFields(fields);
    }
  }, [ active, fields ]);

  useEffect(() => {
    if (newFieldIds === '') {
      return;
    }

    const worker = new Worker(new URL('./watchlist.worker.js', import.meta.url), { type: 'module' });

    worker.onmessage = ({ data: parts }) => setChanges((current) => {
      const next = { ...current };

      for (const part of parts) {
        next[part.id] = appendChanges(current[part.id] ?? NO_CHANGES, part);
      }

      return next;
    });
    worker.postMessage({ blob, fields: newFields, gameCode: game.code, lastTick: player.ticks.last });

    return () => worker.terminate();
  }, [ blob, game, newFieldIds, player ]);

  return changes;
}
