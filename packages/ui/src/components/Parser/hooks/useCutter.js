import { useEffect, useRef } from 'react';

/**
 * The worker lives as long as the component, so the demo is indexed only once.
 */
export default function useCutter(blob, library) {
  const workerRef = useRef(null);

  useEffect(() => {
    const worker = new Worker(new URL('../cutter.worker.js', import.meta.url), { type: 'module' });

    workerRef.current = worker;

    return () => worker.terminate();
  }, []);

  return ({ from, slot, to }) => new Promise((resolve, reject) => {
    workerRef.current.onmessage = ({ data: { clip, error } }) => clip ? resolve(clip) : reject(new Error(error));
    workerRef.current.postMessage({ blob, from, library, slot, to });
  });
}
