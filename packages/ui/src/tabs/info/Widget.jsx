import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../shared.styles';

import * as styles from './Widget.styles';

export function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return <span style={shared.value.empty}>—</span>;
  }

  if (typeof value === 'boolean') {
    return <span style={shared.value.boolean}>{String(value)}</span>;
  }

  if (typeof value === 'number') {
    return <span style={shared.value.number}>{value.toLocaleString('en-US')}</span>;
  }

  return <span style={shared.value.string}>{value}</span>;
}

export default function Widget({ header, columns, data }) {
  return (
    <Box sx={styles.widget}>
      <Box sx={styles.header}>{header}</Box>

      {data ? (
        <Table size='small' sx={styles.table}>
          <TableBody>
            {columns.map((column) => (
              <TableRow key={column.label}>
                <TableCell sx={styles.label}>{column.label}</TableCell>
                <TableCell sx={styles.value}>
                  {column.format ? column.format(column.selector(data)) : formatValue(column.selector(data))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState text='No data' />
      )}
    </Box>
  );
}
