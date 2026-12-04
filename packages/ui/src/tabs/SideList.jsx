import ListRow from '../components/ListRow';
import * as shared from '../shared.styles';

import * as styles from './SideList.styles';

export default function SideList({ items, onSelect, selectedKey }) {
  return items.map(({ badge = null, key, subtitle, title }) => {
    const selected = key === selectedKey;

    return (
      <ListRow key={key} onClick={() => onSelect(key)} selected={selected} style={styles.row}>
        <div style={styles.text}>
          <div style={selected ? styles.selectedTitle : styles.title}>{title}</div>
          {subtitle !== null && <div style={styles.subtitle}>{subtitle}</div>}
        </div>
        {badge !== null && <span style={shared.badge}>{badge}</span>}
      </ListRow>
    );
  });
}
