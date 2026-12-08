import { barbasRecordedVoiceIds } from './barbas-help-voice-assets.js';

export function createBarbasHelpAudio({ documentRef }) {
  const player = documentRef.createElement('audio');
  player.preload = 'none';

  function canSpeak(line) {
    return barbasRecordedVoiceIds.has(line.id);
  }

  function stop() {
    player.pause();
  }

  function speak(line) {
    stop();
    if (!canSpeak(line)) return;
    player.src = new URL(`../../../audio/barbas/${line.id}.mp3`, import.meta.url).href;
    void player.play().catch(() => {});
  }

  return { canSpeak, speak, stop };
}
