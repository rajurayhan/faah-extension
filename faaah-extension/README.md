# FAAAH

**A Chrome extension that plays a sound when your app returns errors.**  
No more staring at the tab — get an audible “FAAAH” (or your own sound) whenever a request matches the HTTP status codes and URLs you care about.

---

## What it does

FAAAH monitors **all network responses** in the browser. When a response:

- Comes from a URL that matches your **allowed patterns** (e.g. your API or localhost), and  
- Has an **HTTP status code** you configured (e.g. 500, 5xx, 4xx),

…the extension plays a sound **in the tab that made the request**. So you can keep coding while another tab hits a failing endpoint and still get notified.

Use it while developing to catch 500s, 502s, 404s, or any range you care about without constantly checking DevTools or the terminal.

---

## Features

- **Toggle on/off** — Enable or disable the extension without changing your settings.
- **URL filtering** — Only react to requests whose URL contains one of your patterns (e.g. `localhost`, `api.myapp.com`).
- **Flexible response codes**  
  - **Exact:** `500`, `502`, `404`  
  - **Wildcards:** `5xx` (500–599), `4xx` (400–499), and `1xx`–`3xx` if you want them.
- **Custom sound** — Upload your own MP3 or use the built-in default.
- **Popup + Options** — Quick config from the extension icon, or full options page for more space.
- **Settings sync** — Uses Chrome sync storage so your config can follow you across devices (custom sound is stored locally).
- **Manifest V3** — No external dependencies, no build step, no npm.

---

## Requirements

- **Chrome** (or a Chromium-based browser that supports Manifest V3 extensions).
- **No Node/npm** — The extension is plain HTML, CSS, and JavaScript.

---

## Installation

### 1. Get the extension

Clone or download this repo and locate the `faaah-extension` folder.

### 2. Add the default sound (optional but recommended)

Place an MP3 file at:

```text
faaah-extension/assets/faaah.mp3
```

If you skip this, the extension still runs; it will use the default only when you haven’t set a **custom sound** in settings. Once you upload a custom MP3 in the popup or options, that will be used instead.

### 3. Load unpacked in Chrome

1. Open **Chrome** and go to `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the **`faaah-extension`** folder.

The FAAAH icon should appear in your toolbar. Click it to open the popup.

---

## Configuration

You can configure everything from:

- **Popup** — Click the extension icon. Best for quick changes (enable/disable, codes, URLs, custom sound).
- **Options page** — Right‑click the icon → **Options**, or open it from the popup link. Same settings, more room and the full “Custom sound” card.

### Settings

| Setting | Description | Example |
|--------|-------------|--------|
| **Extension enabled** | Master on/off. When off, no requests are matched and no sound plays. | Checked = on |
| **URL patterns** | Comma‑separated substrings. A request is considered only if its full URL **contains** at least one of these. | `localhost`, `api.example.com` |
| **Response codes** | Comma‑separated. Use exact codes and/or wildcards. | `500`, `502`, `5xx`, `4xx` |
| **Custom sound** | Optional. Choose an MP3 file to play instead of the default. “Use default” clears it. | Any `.mp3` file |

- **URL matching** is **substring**: if the request URL contains the pattern, it matches. No regex (for now).
- **Response codes**  
  - **Exact:** `404`, `500`, `502`, etc. (100–599).  
  - **Wildcards:** `1xx`, `2xx`, `3xx`, `4xx`, `5xx` (e.g. `5xx` = any 500–599).

Click **Save** (popup or options) to store your config. Sync’d settings (enabled, URLs, codes) use Chrome sync; the custom sound is stored locally.

---

## How it works

1. The extension’s **background** script listens to **every completed** network request (`chrome.webRequest.onCompleted`).
2. For each response it checks: extension enabled, URL matches one of your patterns, status code matches one of your codes (exact or wildcard).
3. If all match and the request belongs to a **tab** (not e.g. a service worker), it sends a message to that tab.
4. The **content script** in that tab receives the message and plays the sound (custom MP3 if set, otherwise the default `faaah.mp3`).

So the sound always plays in the **tab where the failing request happened**, which helps when you have many tabs open.

---

## Project structure

```text
faaah-extension/
├── manifest.json       # Manifest V3: permissions, background, popup, options, content script
├── background.js       # Service worker: webRequest listener, filter, message to tab
├── content.js         # Injected into pages: plays sound on message
├── popup.html         # Popup UI (extension icon click)
├── popup.js           # Popup logic: load/save config, custom sound
├── options.html       # Full options page
├── options.js         # Options logic: same data model as popup
├── assets/
│   └── faaah.mp3      # Default sound (you add this file)
├── README.md          # This file
└── FAAAH_SPEC.md      # Full technical specification
```

---

## Development and debugging

- **Background (service worker)**  
  `chrome://extensions` → find FAAAH → click **“Service worker”** (or “Inspect views: service worker”) to open DevTools. Logs and errors from `background.js` appear here.

- **Popup**  
  Right‑click the extension icon in the toolbar → **Inspect popup**. Use this to debug popup HTML/JS.

- **Options page**  
  Open the options page, then right‑click the page → **Inspect**. Use this to debug options HTML/JS.

- **Content script**  
  Open DevTools (**F12**) in the **tab where the request was made** (the tab that should play the sound). Console and network logs for that page and the content script appear there.

After changing code, go to `chrome://extensions` and click the **reload** icon on the FAAAH card so the extension picks up your changes.

---

## Permissions

| Permission | Why |
|------------|-----|
| `storage` | Save and read your settings (sync for config, local for custom sound). |
| `webRequest` | See when network requests complete and their URL + status code. |
| `<all_urls>` (host) | Listen to completed requests for any URL so we can filter by your patterns. |

The extension does **not** read or modify request/response bodies, and does not use any remote scripts or eval.

---

## Technical spec

For architecture, data model, filtering rules, edge cases, and planned improvements, see **[FAAAH_SPEC.md](./FAAAH_SPEC.md)**.

---

## Author

**Raju Rayhan**  
[github.com/rajurayhan/faah_extension](https://github.com/rajurayhan/faah_extension)

Built in Bangladesh.
