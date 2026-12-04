import jsonReplacer from '../jsonReplacer';

export default function formatValue(value) {
  if (value === undefined) {
    return '∅';
  }

  if (typeof value === 'bigint') {
    return `${value}n`;
  }

  if (Array.isArray(value) || ArrayBuffer.isView(value)) {
    const items = Array.isArray(value) ? value : Array.from(value);

    return `[${items.map(formatValue).join(', ')}]`;
  }

  if (value !== null && typeof value === 'object') {
    return JSON.stringify(value, jsonReplacer);
  }

  return String(value);
}
