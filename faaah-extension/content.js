/**
 * FAAAH — Content script
 * Preloads audio, listens for PLAY_FAAAH, plays default or custom sound.
 */

const MESSAGE_PLAY_FAAAH = 'PLAY_FAAAH';
const AUDIO_SRC = chrome.runtime.getURL('assets/faaah.mp3');
const STORAGE_KEY_CUSTOM_SOUND = 'customSound';

let defaultAudio = null;

function getDefaultAudio() {
  if (!defaultAudio) defaultAudio = new Audio(AUDIO_SRC);
  return defaultAudio;
}

function playFromDataUrl(dataUrl) {
  const a = new Audio(dataUrl);
  a.currentTime = 0;
  a.play().catch(() => {});
}

function playDefault() {
  const a = getDefaultAudio();
  a.currentTime = 0;
  a.play().catch(() => {});
}

function playFaaah() {
  chrome.storage.local.get(STORAGE_KEY_CUSTOM_SOUND, (result) => {
    const base64 = result[STORAGE_KEY_CUSTOM_SOUND];
    if (base64 && typeof base64 === 'string') {
      const dataUrl = 'data:audio/mpeg;base64,' + base64;
      playFromDataUrl(dataUrl);
    } else {
      playDefault();
    }
  });
}

chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === MESSAGE_PLAY_FAAAH) {
    playFaaah();
  }
});
