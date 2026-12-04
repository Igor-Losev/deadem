import { Box, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, SURFACE_COLORS, TEXT_COLORS } from '../../theme';

const HEADER_SURFACE_SX = {
  alignItems: 'center',
  backgroundColor: SURFACE_COLORS.header,
  borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
  display: 'flex',
  height: 36,
  px: 1.5
};

const TABLE_SX = {
  '& td': { borderColor: BORDER_COLORS.subtle, py: 0.75 },
  '& tr:last-of-type td': { borderBottom: 'none' }
};

const LABEL_SX = {
  color: 'text.secondary',
  fontSize: FONT_SIZE.sm,
  whiteSpace: 'nowrap',
  width: '1%'
};

const VALUE_SX = {
  fontFamily: FONT_MONO,
  fontSize: FONT_SIZE.sm,
  wordBreak: 'break-word'
};

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return <span style={{ color: TEXT_COLORS.tertiary }}>—</span>;
  }

  if (typeof value === 'boolean') {
    return <span style={{ color: COLORS.jsonBoolean }}>{String(value)}</span>;
  }

  if (typeof value !== 'number') {
    return <span style={{ color: COLORS.jsonString }}>{value}</span>;
  }

  return (
    <span style={{ color: COLORS.jsonNumber, fontVariantNumeric: 'tabular-nums' }}>
      {value.toLocaleString('en-US')}
    </span>
  );
}

export { formatValue };

export default function Widget({ header, columns, data }) {
  return (
    <Box sx={{ border: `1px solid ${BORDER_COLORS.subtle}`, borderRadius: `${BORDER_RADIUS_PX.large}px`, overflow: 'hidden' }}>
      <Box sx={HEADER_SURFACE_SX}>
        <Typography sx={{ color: COLORS.accent, fontSize: FONT_SIZE.md, fontWeight: 600 }}>
          {header}
        </Typography>
      </Box>

      {data ? (
        <Table size='small' sx={TABLE_SX}>
          <TableBody>
            {columns.map((column) => (
              <TableRow key={column.label}>
                <TableCell sx={LABEL_SX}>{column.label}</TableCell>
                <TableCell sx={VALUE_SX}>
                  {column.format
                    ? column.format(column.selector(data))
                    : formatValue(column.selector(data))}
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
