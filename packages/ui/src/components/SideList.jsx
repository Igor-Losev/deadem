import * as shared from '../theme/shared.styles';
import { COLORS, FONT_SIZE, TEXT_COLORS } from '../theme/tokens';

import ListRow from './ListRow';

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

const baseTitle = { ...shared.ellipsis, ...shared.panelTitle };

const styles = {
  row: { alignItems: 'center', display: 'flex', gap: 8, padding: '7px 12px', userSelect: 'none' },
  text: { flex: 1, minWidth: 0 },
  title: baseTitle,
  selectedTitle: { ...baseTitle, color: COLORS.accent },
  subtitle: { ...shared.ellipsis, color: TEXT_COLORS.tertiary, fontSize: FONT_SIZE.xs }
};
