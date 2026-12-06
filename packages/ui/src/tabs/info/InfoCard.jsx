import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../theme/shared.styles';
import { BORDER_COLORS, BORDER_RADIUS_PX, FONT_MONO, FONT_SIZE, ICON_SIZE, SURFACE_COLORS } from '../../theme/tokens';
import { getValueKind } from '../values';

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

const styles = {
  card: {
    backgroundColor: SURFACE_COLORS.header,
    border: `1px solid ${BORDER_COLORS.subtle}`,
    borderRadius: `${BORDER_RADIUS_PX.large}px`,
    pb: 1.5
  },

  header: { alignItems: 'center', display: 'flex', fontSize: FONT_SIZE.lg, fontWeight: 600, gap: 1, pb: 1, pt: 2, px: 2 },
  icon: { color: 'primary.main', fontSize: ICON_SIZE.md },
  table: { '& td': { border: 0, px: 2, py: 0.5, verticalAlign: 'baseline' } },
  label: { color: 'text.secondary', fontSize: FONT_SIZE.md, whiteSpace: 'nowrap', width: '1%' },
  value: { fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, wordBreak: 'break-word' }
};
