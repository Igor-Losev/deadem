import { useMemo, useState } from 'react';

import { TEAMS } from '../../games/teams';

import getSelectedTracks from './getSelectedTracks';

/**
 * Keeps which events the timeline shows: their types, and the selected team or player.
 */
export default function useEventFilter(initialHiddenTypes, tracks) {
  const [ hiddenTypes, setHiddenTypes ] = useState(initialHiddenTypes);
  const [ selection, setSelection ] = useState(TEAMS[0]);

  const toggleType = (type) => setHiddenTypes(hiddenTypes.includes(type) ? hiddenTypes.filter((hidden) => hidden !== type) : [ ...hiddenTypes, type ]);

  const visibleTracks = useMemo(
    () => getSelectedTracks(tracks, selection).filter(({ type }) => !hiddenTypes.includes(type)),
    [ hiddenTypes, selection, tracks ]
  );

  return { hiddenTypes, selection, setSelection, toggleType, visibleTracks };
}
