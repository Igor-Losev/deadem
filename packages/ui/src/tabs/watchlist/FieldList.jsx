import CloseIcon from '@mui/icons-material/Close';

import ActionButton from '../../components/ActionButton';
import ListRow from '../../components/ListRow';
import { FONT_MONO, FONT_SIZE } from '../../theme';
import { CLASS_STYLE, INDEX_STYLE, NEXT_STYLE } from '../diff/diffStyles';
import { formatValue } from '../diff/EntityDiff';

const ROW_STYLE = { alignItems: 'center', display: 'flex', gap: 8, padding: '6px 8px 6px 12px' };
const ELLIPSIS_STYLE = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const FIELD_STYLE = { flex: 1, minWidth: 0 };
const KEY_STYLE = { ...ELLIPSIS_STYLE, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm };
const VALUE_STYLE = { ...ELLIPSIS_STYLE, ...NEXT_STYLE, fontFamily: FONT_MONO, fontSize: FONT_SIZE.sm, maxWidth: '40%' };

export default function FieldList({ fields, onRemove, onSelect, selectedId, values }) {
  return fields.map((field, index) => (
    <ListRow key={field.id} onClick={() => onSelect(field.id)} selected={field.id === selectedId} style={ROW_STYLE}>
      <div style={FIELD_STYLE}>
        <div style={KEY_STYLE} title={field.key}>{field.key}</div>
        <div style={ELLIPSIS_STYLE}>
          <span style={CLASS_STYLE}>{field.className}</span> <span style={INDEX_STYLE}>index={field.index}</span>
        </div>
      </div>
      <span style={VALUE_STYLE}>{formatValue(values[index])}</span>
      <ActionButton
        icon={CloseIcon}
        onClick={(event) => {
          event.stopPropagation();
          onRemove(field);
        }}
        title='Remove'
      />
    </ListRow>
  ));
}
