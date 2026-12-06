import { TableCell } from '@mui/material';

/**
 * A column shows the value it is sorted by, unless it has `render`.
 */
export default function RowCells({ columns, row }) {
  return columns.map(({ align, color, getValue, header, render = getValue, sx }) => (
    <TableCell align={align} key={header} sx={{ ...sx, color }}>{render(row)}</TableCell>
  ));
}
