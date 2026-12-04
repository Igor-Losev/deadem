import getValueKind from '../getValueKind';
import jsonReplacer from '../jsonReplacer';

const MAX_LENGTH = 160;

/**
 * Returns the value as one line of text.
 */
export default function getValuePreview(value) {
  if (value instanceof Uint8Array) {
    return { kind: 'empty', text: `${value.length.toLocaleString('en-US')} byte${value.length === 1 ? '' : 's'}` };
  }

  const kind = getValueKind(value);

  if (kind === 'empty') {
    return { kind, text: '—' };
  }

  const text = kind === 'object' ? JSON.stringify(value, jsonReplacer, 2).replace(/\s+/g, ' ') : String(value);

  return { kind, text: kind === 'object' && text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text };
}
