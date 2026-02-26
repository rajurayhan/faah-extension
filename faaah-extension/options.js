/**
 * FAAAH — Options page logic
 * Load config from storage, parse inputs, validate, save, show confirmation.
 */

const ID_ENABLED = 'enabled';
const ID_ALLOWED_URLS = 'allowedUrls';
const ID_RESPONSE_CODES = 'responseCodes';
const ID_SAVE = 'save';
const ID_TOAST = 'toast';
const ID_CUSTOM_SOUND_FILE = 'customSoundFile';
const ID_CLEAR_SOUND = 'clearSound';
const ID_SOUND_STATUS = 'soundStatus';
const STORAGE_KEY_CUSTOM_SOUND = 'customSound';

function $(id) {
  return document.getElementById(id);
}

function parseList(value) {
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parse response code input: exact codes (100–599) and wildcards (1xx–5xx).
 * @returns {(number|string)[]} e.g. [500, "5xx", 404]
 */
function parseResponseCodes(value) {
  const out = [];
  for (const s of parseList(value)) {
    const lower = s.toLowerCase();
    if (/^[1-5]xx$/.test(lower)) {
      out.push(lower);
    } else {
      const n = parseInt(s, 10);
      if (Number.isInteger(n) && n >= 100 && n <= 599) out.push(n);
    }
  }
  return out;
}

function showToast(message = 'Saved.') {
  const el = $(ID_TOAST);
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('visible'), 2000);
}

function load() {
  chrome.storage.sync.get(['enabled', 'allowedUrls', 'responseCodes'], (result) => {
    $(ID_ENABLED).checked = result.enabled !== false;
    $(ID_ALLOWED_URLS).value = Array.isArray(result.allowedUrls)
      ? result.allowedUrls.join(', ')
      : 'localhost';
    $(ID_RESPONSE_CODES).value = Array.isArray(result.responseCodes)
      ? result.responseCodes.map((e) => String(e)).join(', ')
      : '500';
  });
}

function save() {
  const enabled = $(ID_ENABLED).checked;
  const allowedUrls = parseList($(ID_ALLOWED_URLS).value);
  const responseCodes = parseResponseCodes($(ID_RESPONSE_CODES).value);

  if (responseCodes.length === 0) {
    showToast('Enter at least one code (e.g. 500, 5xx, 4xx).');
    return;
  }

  chrome.storage.sync.set(
    { enabled, allowedUrls, responseCodes },
    () => showToast('Saved.')
  );
}

function updateSoundStatus(hasCustom) {
  const el = $(ID_SOUND_STATUS);
  if (el) el.textContent = hasCustom ? 'Using custom sound.' : 'Using default sound.';
}

function loadSoundState() {
  chrome.storage.local.get(STORAGE_KEY_CUSTOM_SOUND, (result) => {
    updateSoundStatus(!!result[STORAGE_KEY_CUSTOM_SOUND]);
  });
}

function onCustomSoundFileChange(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return;
    const base64 = dataUrl.indexOf(',') >= 0 ? dataUrl.split(',')[1] : dataUrl;
    chrome.storage.local.set({ [STORAGE_KEY_CUSTOM_SOUND]: base64 }, () => {
      updateSoundStatus(true);
      showToast('Custom sound saved.');
    });
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function clearCustomSound() {
  chrome.storage.local.remove(STORAGE_KEY_CUSTOM_SOUND, () => {
    updateSoundStatus(false);
    showToast('Using default sound.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  load();
  loadSoundState();
  $(ID_SAVE).addEventListener('click', save);
  $(ID_CUSTOM_SOUND_FILE).addEventListener('change', onCustomSoundFileChange);
  $(ID_CLEAR_SOUND).addEventListener('click', clearCustomSound);
});
