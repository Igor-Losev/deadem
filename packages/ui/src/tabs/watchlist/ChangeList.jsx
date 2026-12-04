import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { Box, LinearProgress } from '@mui/material';

import EmptyState from '../../components/EmptyState';
import ListRow from '../../components/ListRow';
import PanelToolbar from '../../components/PanelToolbar';
import VirtualList from '../../components/VirtualList';
import { formatTime } from '../../player/formatTime';
import * as shared from '../../shared.styles';
import Change from '../diff/Change';
import * as diff from '../diff/diff.styles';
import formatValue from '../formatValue';

import * as styles from './ChangeList.styles';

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
        <span style={diff.className}>{field.className}</span>
        <span style={diff.index}>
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
