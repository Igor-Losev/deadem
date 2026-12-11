import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { Box, LinearProgress } from '@mui/material';
import { alpha } from '@mui/material/styles';

import EmptyState from '../../components/EmptyState';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import { formatTime } from '../../player/player';
import * as shared from '../../theme/shared.styles';
import { COLORS, FONT_SIZE, ICON_SIZE, TEXT_COLORS } from '../../theme/tokens';
import Change from '../Change';
import { formatValue } from '../values';

function SearchProgress({ percent }) {
  return (
    <Box sx={styles.search}>
      <LinearProgress sx={styles.searchBar} value={percent} variant='determinate' />
      <SearchIcon sx={styles.searchIcon} />
      Searching
      <Box ml='auto'>{percent}%</Box>
    </Box>
  );
}

export default function ChangeList({ changes: { complete, progress, ticks, values }, field, onEntityOpen, player, playing, tick }) {
  const position = ticks.findLastIndex((changeTick) => changeTick <= tick);

  return (
    <>
      <PanelToolbar>
        <span style={shared.entityClassName}>{field.className}</span>
        <span style={shared.entityIndex}>
          index=<span onClick={() => onEntityOpen(field.handle)} style={shared.entityLink} title='Open entity'>{field.index}</span>
        </span>
        <span style={shared.badge}>{ticks.length.toLocaleString('en-US')}</span>
        {!complete && <SearchProgress percent={Math.round(progress * 100)} />}
      </PanelToolbar>

      <Box sx={shared.columnHeaders}>
        <span style={styles.tick}>Tick</span>
        <span style={styles.time}>Time</span>
        <span>Change</span>
      </Box>

      {complete && ticks.length === 0 ? (
        <EmptyState icon={InboxOutlinedIcon} text='This field never gets a value' />
      ) : (
        <VirtualList
          activeIndex={position}
          count={ticks.length}
          playing={playing}
          renderRow={(index, style) => (
            <ListRow key={index} onClick={() => player.seek(ticks[index])} selected={index === position} style={style}>
              <span style={styles.tickValue}>{ticks[index]}</span>
              <span style={styles.timeValue}>{formatTime(ticks[index] * player.ticks.interval)}</span>
              <span style={styles.change}>
                <Change next={formatValue(values[index])} previous={index > 0 ? formatValue(values[index - 1]) : null} />
              </span>
            </ListRow>
          )}
        />
      )}
    </>
  );
}

const baseTick = { flexShrink: 0, width: 64 };
const baseTime = { flexShrink: 0, width: 48 };

const styles = {
  tick: baseTick,
  time: baseTime,
  tickValue: { ...baseTick, color: TEXT_COLORS.secondary },
  timeValue: { ...baseTime, color: TEXT_COLORS.tertiary },
  change: { ...shared.ellipsis, flex: 1 },

  search: {
    alignItems: 'center',
    color: 'text.primary',
    display: 'flex',
    fontSize: FONT_SIZE.md,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    gap: 0.75,
    height: 28,
    isolation: 'isolate',
    lineHeight: '20px',
    ml: 'auto',
    position: 'relative',
    px: 1,
    width: 220
  },

  searchBar: {
    backgroundColor: COLORS.accentBackground,
    borderRadius: 1,
    height: '100%',
    inset: 0,
    position: 'absolute',
    zIndex: -1,
    '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${alpha(COLORS.accentStrong, 0.2)}, ${alpha(COLORS.accentStrong, 0.75)})` }
  },

  searchIcon: { color: 'primary.main', fontSize: ICON_SIZE.sm }
};
