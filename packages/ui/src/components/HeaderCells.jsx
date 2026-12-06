import { TableCell, TableSortLabel } from '@mui/material';

export default function HeaderCells({ columns, sort }) {
  return columns.map(({ align, header, sx }) => {
    const active = header === sort.header;

    return (
      <TableCell align={align} key={header} sortDirection={active ? sort.direction : false} sx={sx}>
        <TableSortLabel active={active} direction={active ? sort.direction : 'asc'} onClick={() => sort.toggle(header)}>{header}</TableSortLabel>
      </TableCell>
    );
  });
}
