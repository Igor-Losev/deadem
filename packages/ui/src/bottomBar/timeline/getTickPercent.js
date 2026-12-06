export default function getTickPercent(tick, { first, last }) {
  return (tick - first) / (last - first) * 100;
}
