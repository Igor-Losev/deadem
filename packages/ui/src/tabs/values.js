const MAX_LENGTH = 160;

export function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(' ');
}

export function jsonReplacer(key, value) {
  if (typeof value === 'bigint') {
    return `${value}n`;
  }

  if (value instanceof Uint8Array) {
    return toHex(value);
  }

  return ArrayBuffer.isView(value) ? Array.from(value) : value;
}

export function formatValue(value) {
  if (value === undefined) {
    return '∅';
  }

  if (typeof value === 'bigint') {
    return `${value}n`;
  }

  if (Array.isArray(value) || ArrayBuffer.isView(value)) {
    return `[${Array.from(value, formatValue).join(', ')}]`;
  }

  return value !== null && typeof value === 'object' ? JSON.stringify(value, jsonReplacer) : String(value);
}

/**
 * The kind of a value defines its color.
 */
export function getValueKind(value) {
  if (value === null || value === undefined || value === '') {
    return 'empty';
  }

  return typeof value === 'bigint' || Array.isArray(value) || ArrayBuffer.isView(value) ? 'number' : typeof value;
}

/**
 * Returns the value as one line of text.
 */
export function getValuePreview(value) {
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

export function toPlainObject(value) {
  if (Array.isArray(value)) {
    return value.map(toPlainObject);
  }

  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value)) {
    return value;
  }

  const prototype = Object.getPrototypeOf(value);
  const keys = prototype === Object.prototype || prototype === null ? Object.keys(value) : Object.keys(prototype);

  const plain = { };

  for (const key of keys) {
    if (value[key] !== undefined) {
      plain[key] = toPlainObject(value[key]);
    }
  }

  return plain;
}
