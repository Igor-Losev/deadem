import { Box, Typography } from '@mui/material';

import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import { COLORS, FONT_SIZE, TEXT_COLORS } from '../../theme';

const ROW_STYLE = {
  alignItems: 'center',
  display: 'flex',
  gap: 8,
  padding: '7px 12px',
  userSelect: 'none'
};

const ELLIPSIS_STYLE = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
};

function SlotRow({ isSelected, name, onClick, slot }) {
  return (
    <ListRow onClick={onClick} selected={isSelected} style={ROW_STYLE}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ ...ELLIPSIS_STYLE, color: isSelected ? COLORS.accent : 'inherit', fontSize: FONT_SIZE.md, fontWeight: 600 }}>
          {name ?? `Slot ${slot}`}
        </div>
        {name !== null && (
          <div style={{ ...ELLIPSIS_STYLE, color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.xs }}>
            slot {slot}
          </div>
        )}
      </div>
    </ListRow>
  );
}

export default function SlotList({ onSelect, rows, selectedSlot }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden', width: 260 }}>
      <PanelToolbar>
        <Typography color='text.secondary' flex={1} fontSize={FONT_SIZE.md} fontWeight={600}>Players</Typography>
        <Typography color='text.tertiary' fontSize={FONT_SIZE.sm}>{rows.length}</Typography>
      </PanelToolbar>
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {rows.map((row) => (
          <SlotRow
            key={row.slot}
            isSelected={row.slot === selectedSlot}
            name={row.name}
            onClick={() => onSelect(row.slot)}
            slot={row.slot}
          />
        ))}
      </Box>
    </Box>
  );
}
