import SearchOffIcon from '@mui/icons-material/SearchOff';

import EmptyState from '../../components/EmptyState';
import * as shared from '../../theme/shared.styles';

import * as styles from './diff.styles';

/**
 * `getDetails` renders the text after the name of an event, `renderChange` renders one of its changes.
 */
export default function DiffList({ events, getDetails = null, renderChange }) {
  if (events.length === 0) {
    return <EmptyState icon={SearchOffIcon} text='No changes match your filter' />;
  }

  return (
    <div style={styles.list}>
      {events.map((event, position) => (
        <div key={position}>
          <div style={styles.head}>
            <span style={styles.getChip(event.operation)}>{event.operation}</span>
            <span style={styles.eventName}>{event.name}</span>
            {getDetails !== null && getDetails(event)}
            {event.changes.length > 0 && <span style={shared.badge}>{event.changes.length}</span>}
          </div>

          <div style={styles.changes}>
            {event.changes.map((change) => renderChange(change, event))}
          </div>
        </div>
      ))}
    </div>
  );
}
