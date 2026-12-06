import jsonReplacer from './jsonReplacer';

export default function formatValue(value) {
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
