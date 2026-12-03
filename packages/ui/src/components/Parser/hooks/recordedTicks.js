/**
 * Seeks to the tick, or to the next recorded one if the tick is empty.
 * A seek that falls before the first snapshot skips packets, so it starts over from the first tick.
 */
export async function seekToRecordedTick(player, tick, historyRef) {
  const firstTick = player.getFirstTick();

  historyRef.current = [];
  await player.seekToTick(tick);

  if (tick > firstTick && player.getCurrentTick() === firstTick) {
    historyRef.current = [];
    await player.seekToTick(firstTick);
  }

  let hasNext = true;

  while (hasNext && player.getCurrentTick() < tick) {
    hasNext = player.nextTick();
  }
}

/**
 * Plays from the first match tick if the player is before it, without waiting through the empty part of a cut demo.
 */
export async function playRecordedTicks(player, rate) {
  let hasNext = true;

  while (hasNext && player.getCurrentTick() <= 0) {
    hasNext = player.nextTick();
  }

  await player.play(rate);
}
