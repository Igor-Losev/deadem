import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../shared.styles';
import getValueKind from '../getValueKind';

import * as styles from './InfoCard.styles';

const NUMBER_FORMAT = { maximumFractionDigits: 5 };

function Value({ value }) {
  const kind = getValueKind(value);

  return <span style={shared.value[kind]}>{kind === 'number' ? value.toLocaleString('en-US', NUMBER_FORMAT) : String(value)}</span>;
}

export default function InfoCard({ data, icon: Icon, labels, title }) {
  const keys = Object.keys(labels).filter((key) => getValueKind(data?.[key]) !== 'empty');

  return (
    <Box sx={styles.card}>
      <Box sx={styles.header}>
        <Icon sx={styles.icon} />
        {title}
      </Box>

      {keys.length === 0 ? <EmptyState text='No data' /> : (
        <Table size='small' sx={styles.table}>
          <TableBody>
            {keys.map((key) => (
              <TableRow key={key}>
                <TableCell sx={styles.label}>{labels[key]}</TableCell>
                <TableCell sx={styles.value}><Value value={data[key]} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
