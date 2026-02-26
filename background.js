/**
 * FAAAH — Background service worker
 * Listens to webRequest.onCompleted, applies config filter, notifies tab to play sound.
 */

const DEFAULT_CONFIG = {
  enabled: true,
  allowedUrls: ['localhost'],
  responseCodes: [500],
};

const MESSAGE_PLAY_FAAAH = 'PLAY_FAAAH';

/**
 * Load config from chrome.storage.sync with safe fallback.
 * responseCodes: (number | '1xx'|'2xx'|'3xx'|'4xx'|'5xx')[]
 */
async function getConfig() {
  try {
    const result = await chrome.storage.sync.get([
      'enabled',
      'allowedUrls',
      'responseCodes',
    ]);
    return {
      enabled: result.enabled !== false,
      allowedUrls: Array.isArray(result.allowedUrls)
        ? result.allowedUrls
        : DEFAULT_CONFIG.allowedUrls,
      responseCodes: Array.isArray(result.responseCodes)
        ? result.responseCodes
        : DEFAULT_CONFIG.responseCodes,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

/**
 * Check if statusCode matches a single entry (exact number or Nxx range).
 * @param {number} statusCode
 * @param {number|string} entry
 */
function codeMatches(statusCode, entry) {
  if (typeof entry === 'number') {
    return statusCode === entry;
  }
  if (typeof entry === 'string' && /^[1-5]xx$/i.test(entry)) {
    const digit = parseInt(entry[0], 10);
    return statusCode >= digit * 100 && statusCode < (digit + 1) * 100;
  }
  return false;
}

/**
 * Check if request matches current config.
 */
function matchesFilter(details, config) {
  if (!config.enabled) return false;
  if (details.tabId === -1) return false;

  const urlMatch = config.allowedUrls.some((pattern) =>
    details.url.includes(pattern.trim())
  );
  if (!urlMatch) return false;

  return config.responseCodes.some((entry) => codeMatches(details.statusCode, entry));
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['enabled', 'allowedUrls', 'responseCodes'], (result) => {
    if (result.enabled === undefined && result.allowedUrls === undefined && result.responseCodes === undefined) {
      chrome.storage.sync.set(DEFAULT_CONFIG);
    }
  });
});

chrome.webRequest.onCompleted.addListener(
  async (details) => {
    const config = await getConfig();
    if (!matchesFilter(details, config)) return;

    try {
      await chrome.tabs.sendMessage(details.tabId, { type: MESSAGE_PLAY_FAAAH });
    } catch {
      // Tab may be invalid or content script not ready; ignore
    }
  },
  { urls: ['<all_urls>'] }
);
