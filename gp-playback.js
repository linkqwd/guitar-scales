// alphaTab's worker ignores play() while a pause is still pending.
export function restartPlayback(player, canStart = () => true) {
  if (!player?.isReadyForPlayback) return () => {};
  const start = () => {
    if (!canStart()) return;
    player.tickPosition = player.playbackRange?.startTick ?? 0;
    player.play();
  };
  if (player.playerState !== 1) {
    start();
    return () => {};
  }
  const off = player.playerStateChanged.on(event => {
    if (event.state === 1) return;
    off();
    start();
  });
  player.pause();
  return off;
}
