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
import * as shared from '../../shared.styles';
import Change from '../diff/Change';
import * as diff from '../diff/diff.styles';
import formatValue from '../diff/formatValue';

import * as styles from './ChangeList.styles';

export default function ChangeList({ changes: { complete, ticks, values }, field, onEntityOpen, onSeek, playing, tick, tickInterval }) {
  const position = ticks.findLastIndex((changeTick) => changeTick <= tick);
  const previous = ticks[position] === tick ? position - 1 : position;
  const next = position + 1;

  return (
    <>
      <PanelToolbar>
        <span style={diff.className}>{field.className}</span>
        <span style={diff.index}>
          index=<span onClick={() => onEntityOpen(field.handle)} style={shared.entityLink} title='Open entity'>{field.index}</span>
        </span>
        <span style={shared.badge}>{ticks.length.toLocaleString('en-US')}</span>
        {!complete && <span style={styles.status}>Searching…</span>}
        <Box flex={1} />
        <ActionButton disabled={previous < 0} icon={KeyboardArrowUpIcon} iconSize='md' onClick={() => onSeek(ticks[previous])} title='Previous change' />
        <ActionButton disabled={next === ticks.length} icon={KeyboardArrowDownIcon} iconSize='md' onClick={() => onSeek(ticks[next])} title='Next change' />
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
            <ListRow key={index} onClick={() => onSeek(ticks[index])} selected={index === position} style={style}>
              <span style={styles.tickValue}>{ticks[index]}</span>
              <span style={styles.timeValue}>{formatTime(ticks[index] * tickInterval)}</span>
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
