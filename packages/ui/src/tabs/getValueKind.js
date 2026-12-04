/**
 * The kind of a value defines its color.
 */
export default function getValueKind(value) {
  if (value === null || value === undefined || value === '') {
    return 'empty';
  }

  return typeof value === 'bigint' || Array.isArray(value) || ArrayBuffer.isView(value) ? 'number' : typeof value;
}
