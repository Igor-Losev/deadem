export default function compare(left, right) {
  if (typeof left === 'string') {
    return left.localeCompare(right);
  }

  return left - right;
}
