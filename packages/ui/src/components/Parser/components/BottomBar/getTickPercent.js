export default function getTickPercent(tick, ticks) {
  return (tick - ticks.first) / (ticks.last - ticks.first) * 100;
}
