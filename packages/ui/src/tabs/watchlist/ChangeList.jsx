import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Box } from '@mui/material';

import ActionButton from '../../components/ActionButton';
import EmptyState from '../../components/EmptyState';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import { formatTime } from '../../player/formatTime';
import { BORDER_COLORS, COLUMN_HEADER_STYLE, COUNT_BADGE_STYLE, ENTITY_LINK_STYLE, FONT_MONO, FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme';
import { ARROW_STYLE, CLASS_STYLE, INDEX_STYLE, NEXT_STYLE, PREV_STYLE } from '../diff/diffStyles';
import { formatValue } from '../diff/EntityDiff';

const COLUMN_GAP = 10;
const TICK_STYLE = { color: TEXT_COLORS.secondary, flexShrink: 0, width: 64 };
const TIME_STYLE = { color: TEXT_COLORS.tertiary, flexShrink: 0, width: 48 };
const CHANGE_STYLE = { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' };
const ROW_STYLE = {
  alignItems: 'center',
  display: 'flex',
  fontFamily: FONT_MONO,
  fontSize: FONT_SIZE.sm,
  gap: COLUMN_GAP,
  padding: '0 12px',
  whiteSpace: 'nowrap'
};
const HEADER_SX = { borderBottom: `1px solid ${BORDER_COLORS.subtle}`, height: 24, px: 1.5 };
const STATUS_STYLE = { color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.sm };

export default function ChangeList({ changes: { complete, ticks, values }, field, onEntityOpen, onSeek, playing, tick, tickInterval }) {
  const position = ticks.findLastIndex((changeTick) => changeTick <= tick);
  const previous = ticks[position] === tick ? position - 1 : position;
  const next = position + 1;

  return (
    <>
      <PanelToolbar>
        <span style={CLASS_STYLE}>{field.className}</span>
        <span style={INDEX_STYLE}>
          index=<span onClick={() => onEntityOpen(field.handle)} style={ENTITY_LINK_STYLE} title='Open entity'>{field.index}</span>
        </span>
        <span style={COUNT_BADGE_STYLE}>{ticks.length.toLocaleString('en-US')}</span>
        {!complete && <span style={STATUS_STYLE}>Searching…</span>}
        <Box flex={1} />
        <ActionButton disabled={previous < 0} icon={KeyboardArrowUpIcon} iconSize={ICON_SIZE.md} onClick={() => onSeek(ticks[previous])} title='Previous change' />
        <ActionButton disabled={next === ticks.length} icon={KeyboardArrowDownIcon} iconSize={ICON_SIZE.md} onClick={() => onSeek(ticks[next])} title='Next change' />
      </PanelToolbar>

      <Box alignItems='center' display='flex' gap={`${COLUMN_GAP}px`} sx={HEADER_SX}>
        <span style={{ ...COLUMN_HEADER_STYLE, width: TICK_STYLE.width }}>Tick</span>
        <span style={{ ...COLUMN_HEADER_STYLE, width: TIME_STYLE.width }}>Time</span>
        <span style={COLUMN_HEADER_STYLE}>Change</span>
      </Box>

      {complete && ticks.length === 0 ? (
        <EmptyState icon={InboxOutlinedIcon} text='This field never gets a value' />
      ) : (
        <VirtualList
          activeIndex={position}
          count={ticks.length}
          playing={playing}
          renderRow={(index, style) => (
            <ListRow key={index} onClick={() => onSeek(ticks[index])} selected={index === position} style={{ ...ROW_STYLE, ...style }}>
              <span style={TICK_STYLE}>{ticks[index]}</span>
              <span style={TIME_STYLE}>{formatTime(ticks[index] * tickInterval)}</span>
              <span style={CHANGE_STYLE}>
                {index > 0 && <><span style={PREV_STYLE}>{formatValue(values[index - 1])}</span><span style={ARROW_STYLE}> → </span></>}
                <span style={NEXT_STYLE}>{formatValue(values[index])}</span>
              </span>
            </ListRow>
          )}
        />
      )}
    </>
  );
}
