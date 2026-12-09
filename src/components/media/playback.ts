/**
 * Global playback budget (Technical Brief §21 "limited simultaneous video
 * playback"). Any video that wants to play asks for a slot; when the budget
 * is full, the oldest player is paused.
 */

const MAX_PLAYING = 2;
const playing: HTMLVideoElement[] = [];

export function requestPlay(video: HTMLVideoElement): Promise<void> {
  const i = playing.indexOf(video);
  if (i >= 0) playing.splice(i, 1);
  playing.push(video);
  while (playing.length > MAX_PLAYING) {
    const oldest = playing.shift();
    oldest?.pause();
  }
  return video.play().catch(() => {
    // Autoplay can be refused (e.g. iOS Low Power Mode). The poster remains.
    release(video);
  });
}

export function release(video: HTMLVideoElement) {
  const i = playing.indexOf(video);
  if (i >= 0) playing.splice(i, 1);
  video.pause();
}

export function currentlyPlaying(): number {
  return playing.length;
}
