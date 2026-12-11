import { blueGrey, green, red } from '@mui/material/colors';

/**
 * Columns of the Summary table that every game has.
 */
export const NAME_COLUMN = { getValue: ({ name }) => name ?? '', header: 'Player' };

export function createStatColumn(header, key, color, format = (value) => value.toLocaleString('en-US')) {
  const getValue = (player) => player[key] ?? 0;

  return { align: 'right', color, getValue, header, render: (player) => format(getValue(player)) };
}

export const SCORE_COLUMNS = [
  createStatColumn('K', 'kills', green[400]),
  createStatColumn('D', 'deaths', red[400]),
  createStatColumn('A', 'assists', blueGrey[300])
];
