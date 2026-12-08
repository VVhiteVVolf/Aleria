import { barbasRecordedVoiceIds } from './barbas-help-voice-assets.js';

export function createBarbasHelpAudio({ documentRef, runtime }) {
  const speech = runtime.speechSynthesis;
  const player = documentRef.createElement('audio');
  player.preload = 'none';
  let utterance = null;

  function localVoice() {
    return speech?.getVoices().find(voice => voice.localService && /^de(?:[-_]|$)/i.test(voice.lang));
  }

  function canSpeak(line) {
    return barbasRecordedVoiceIds.has(line.id) || Boolean(runtime.SpeechSynthesisUtterance && localVoice());
  }

  function stop() {
    player.pause();
    if (utterance) speech.cancel();
    utterance = null;
  }

  function speak(line) {
    stop();
    if (barbasRecordedVoiceIds.has(line.id)) {
      player.src = new URL(`../../../audio/barbas/${line.id}.mp3`, import.meta.url).href;
      void player.play().catch(() => {});
      return;
    }
    const voice = localVoice();
    if (!voice || !runtime.SpeechSynthesisUtterance) return;
    const request = new runtime.SpeechSynthesisUtterance(line.text);
    request.voice = voice;
    request.lang = voice.lang;
    request.pitch = 1.45;
    request.rate = 1.06;
    request.addEventListener('end', () => {
      if (utterance === request) utterance = null;
    }, { once: true });
    utterance = request;
    speech.speak(request);
  }

  return { canSpeak, speak, stop };
}
