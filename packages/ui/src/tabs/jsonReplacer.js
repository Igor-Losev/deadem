import toHex from './toHex';

export default function jsonReplacer(key, value) {
  if (typeof value === 'bigint') {
    return `${value}n`;
  }

  if (value instanceof Uint8Array) {
    return toHex(value);
  }

  return ArrayBuffer.isView(value) ? Array.from(value) : value;
}
