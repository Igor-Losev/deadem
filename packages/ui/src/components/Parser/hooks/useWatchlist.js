import { useCallback, useEffect, useState } from 'react';

export default function useWatchlist(blob) {
  const [ watchedFields, setWatchedFields ] = useState([ ]);

  useEffect(() => () => setWatchedFields([ ]), [ blob ]);

  const handleFieldToggled = useCallback((field) => {
    setWatchedFields((current) => {
      const others = current.filter(({ id }) => id !== field.id);

      return others.length < current.length ? others : [ ...current, field ];
    });
  }, []);

  return { handleFieldToggled, watchedFields };
}
