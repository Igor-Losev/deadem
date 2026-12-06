import { useMemo, useState } from 'react';

const { compare: compareTexts } = new Intl.Collator('en-US', { numeric: true });

function compare(left, right) {
  return typeof left === 'string' ? compareTexts(left, right) : left - right;
}

/**
 * Sorts the rows by one column. The next click on its header reverses the order.
 */
export default function useSort(rows, columns, initialHeader) {
  const [ { header, reversed }, setSort ] = useState({ header: initialHeader, reversed: false });

  const { descending = false, getValue } = columns.find((column) => column.header === header);
  const direction = descending === reversed ? 'asc' : 'desc';

  const sortedRows = useMemo(() => {
    const sign = direction === 'asc' ? 1 : -1;

    return [ ...rows ].sort((left, right) => sign * compare(getValue(left), getValue(right)));
  }, [ direction, getValue, rows ]);

  const toggle = (nextHeader) => setSort({ header: nextHeader, reversed: nextHeader === header && !reversed });

  return { sort: { direction, header, toggle }, sortedRows };
}
