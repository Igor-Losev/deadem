import { useEffect, useState } from 'react';

const NO_TRACKS = {};

export default function useTimeline(blob, library) {
  const [ tracks, setTracks ] = useState(NO_TRACKS);

  useEffect(() => {
    if (blob === null) {
      return;
    }

    const worker = new Worker(new URL('../timeline.worker.js', import.meta.url), { type: 'module' });

    worker.onmessage = ({ data: track }) => setTracks((current) => ({ ...current, [track.id]: track }));
    worker.postMessage({ blob, library });

    return () => {
      worker.terminate();
      setTracks(NO_TRACKS);
    };
  }, [ blob, library ]);

  return tracks;
}
