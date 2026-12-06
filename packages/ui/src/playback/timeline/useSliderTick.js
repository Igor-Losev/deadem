import { useEffect, useState } from 'react';

const PLAYBACK_REFRESH_INTERVAL_MS = 250;

/**
 * During playback the slider moves less often than the tick changes, because it is slow to render.
 */
export default function useSliderTick(tickStore, playing) {
  const [ tick, setTick ] = useState(tickStore.getCurrent);

  useEffect(() => {
    const refresh = () => setTick(tickStore.getCurrent());

    refresh();

    if (!playing) {
      return tickStore.subscribe(refresh);
    }

    const intervalId = setInterval(refresh, PLAYBACK_REFRESH_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [ playing, tickStore ]);

  return tick;
}
