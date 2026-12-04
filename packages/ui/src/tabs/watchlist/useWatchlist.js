import { useCallback, useState } from 'react';

export default function useWatchlist() {
  const [ watchedFields, setWatchedFields ] = useState([ ]);

  const toggleField = useCallback((field) => {
    setWatchedFields((current) => {
      const others = current.filter(({ id }) => id !== field.id);

      return others.length < current.length ? others : [ ...current, field ];
    });
  }, []);

  return { toggleField, watchedFields };
}
