import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../shared.styles';
import getValueKind from '../getValueKind';

import * as styles from './Widget.styles';

const NUMBER_FORMAT = { maximumFractionDigits: 5 };

function formatValue(value, kind) {
  if (kind === 'empty') {
    return '—';
  }

  return kind === 'number' ? value.toLocaleString('en-US', NUMBER_FORMAT) : String(value);
}

function Value({ value }) {
  const kind = getValueKind(value);

  return <span style={shared.value[kind]}>{formatValue(value, kind)}</span>;
}

export default function Widget({ data, header, labels }) {
  return (
    <Box sx={styles.widget}>
      <Box sx={styles.header}>{header}</Box>

      {data === null ? <EmptyState text='No data' /> : (
        <Table size='small' sx={styles.table}>
          <TableBody>
            {Object.entries(labels).map(([ key, label ]) => (
              <TableRow key={key}>
                <TableCell sx={styles.label}>{label}</TableCell>
                <TableCell sx={styles.value}><Value value={data[key]} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
