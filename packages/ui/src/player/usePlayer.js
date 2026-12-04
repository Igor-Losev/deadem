import { useEffect } from 'react';

import { useStore } from './store';

const TICK_REFRESH_INTERVAL_MS = 50;

export default function usePlayer(player, live) {
  const state = useStore(player.stateStore);
  const { playing } = state;

  useEffect(() => {
    if (!live || !playing) {
      return;
    }

    const intervalId = setInterval(() => player.refreshTick(), TICK_REFRESH_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [ live, player, playing ]);

  return state;
}
