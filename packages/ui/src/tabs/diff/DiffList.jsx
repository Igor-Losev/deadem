import SearchOffIcon from '@mui/icons-material/SearchOff';

import EmptyState from '../../components/EmptyState';

import * as styles from './diff.styles';

/**
 * `getDetails` renders the text after the name of an event, `renderChange` renders one of its changes.
 */
export default function DiffList({ events, getDetails, headStyle = styles.head, renderChange }) {
  if (events.length === 0) {
    return <EmptyState icon={SearchOffIcon} text='No changes match your filter' />;
  }

  return (
    <div style={styles.list}>
      {events.map((event, position) => (
        <div key={position} style={styles.block}>
          <div style={headStyle}>
            <span style={styles.getChip(event.operation)}>{event.operation}</span>
            <span style={styles.className}>{event.name}</span>
            <span style={styles.index}>{getDetails(event)}</span>
          </div>

          {event.changes.map((change) => renderChange(change, event))}
        </div>
      ))}
    </div>
  );
}
