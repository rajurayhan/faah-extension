# FAAAH Chrome Extension — Technical Specification

## 1. Overview

FAAAH is a Chrome Extension (Manifest V3) that:

* Monitors network responses
* Filters them based on:

  * Extension enabled/disabled state
  * Allowed URL patterns
  * Configured HTTP response codes
* Plays a "FAAAH" sound in the originating tab when a match occurs

The extension is configurable via an Options page.

---

## 2. Goals

### Functional Requirements

1. User can toggle FAAAH ON/OFF
2. User can define allowed URL patterns
3. User can define response codes to trigger sound
4. Extension listens to network responses globally
5. Sound plays in the tab where the failing request occurred
6. Settings persist via `chrome.storage.sync`

### Non-Functional Requirements

* Manifest V3 compatible
* No external dependencies
* Minimal performance overhead
* Clean modular structure
* Easy to extend (cooldown, volume, UI enhancements)

---

## 3. Architecture

### High-Level Flow

```
Network Response
        ↓
background.js (webRequest listener)
        ↓
Check configuration (storage)
        ↓
If match → send message to tab
        ↓
content.js receives message
        ↓
Play faaah.mp3
```

---

## 4. Project Structure

```
faaah-extension/
│
├── manifest.json
├── background.js
├── content.js
├── options.html
├── options.js
├── assets/
│   └── faaah.mp3
└── README.md
```

---

## 5. Manifest (Manifest V3)

### Required Permissions

* `storage`
* `webRequest`
* `host_permissions: <all_urls>`

### Key Components

* `background.service_worker`
* `content_scripts`
* `options_page`
* `web_accessible_resources`

---

## 6. Data Model

Stored in `chrome.storage.sync`

```js
{
  enabled: boolean,
  allowedUrls: string[],
  responseCodes: number[]
}
```

### Default Config

```js
{
  enabled: true,
  allowedUrls: ["localhost"],
  responseCodes: [500]
}
```

---

## 7. Component Responsibilities

### 7.1 background.js

Responsibilities:

* Initialize default config on install
* Listen to `chrome.webRequest.onCompleted`
* Filter:

  * `config.enabled`
  * `details.url` includes allowed URL
  * `details.statusCode` matches responseCodes
* Send message to appropriate tab

Edge Cases:

* `details.tabId === -1` → ignore (non-tab requests)
* Handle missing config safely

---

### 7.2 content.js

Responsibilities:

* Preload audio file
* Listen for `PLAY_FAAAH` message
* Play audio safely (handle autoplay restrictions)

Considerations:

* Prevent overlapping sound (optional cooldown)
* Reset `currentTime` before replay

---

### 7.3 options.html

UI Elements:

* Checkbox → Enable/Disable
* Text input → Allowed URLs (comma separated)
* Text input → Response Codes (comma separated)
* Save button

No framework. Pure HTML + JS.

---

### 7.4 options.js

Responsibilities:

* Load stored config on DOMContentLoaded
* Parse comma-separated values
* Validate numeric response codes
* Save back to storage
* Show confirmation

Parsing Strategy:

```
split(',')
trim()
filter(Boolean)
```

Response codes must be converted using `parseInt`.

---

## 8. Filtering Logic Specification

### URL Matching Strategy (v1)

Simple substring matching:

```
details.url.includes(allowedPattern)
```

Future improvement:

* Regex support
* Wildcard matching
* Domain-only parsing

---

### Response Code Matching

Exact match:

```
responseCodes.includes(details.statusCode)
```

Future enhancement:

* Range support (e.g. 500-599)
* "4xx" shorthand
* Presets (Server Errors, Client Errors)

---

## 9. Error Handling

### Ignore if:

* Extension disabled
* No matching URL
* No matching status code
* Invalid tabId
* Storage unavailable

### Audio Errors

Use:

```js
audio.play().catch(() => {})
```

Never crash content script.

---

## 10. Security Considerations

* No external scripts
* No eval
* No remote code
* Limited permissions
* Avoid logging sensitive URLs in production

---

## 11. Performance Considerations

* webRequest listener fires frequently
* Must return early if disabled
* Avoid heavy regex until needed
* Avoid large storage reads per request (optional improvement: cache config in memory and listen for storage changes)

---

## 12. Testing Plan

### Manual Testing

1. Enable extension
2. Configure:

   * URL: localhost
   * Codes: 500
3. Trigger failing API call
4. Confirm sound plays

Test matrix:

| Enabled | URL Match | Code Match | Should Play |
| ------- | --------- | ---------- | ----------- |
| ❌       | ✅         | ✅          | ❌           |
| ✅       | ❌         | ✅          | ❌           |
| ✅       | ✅         | ❌          | ❌           |
| ✅       | ✅         | ✅          | ✅           |

---

## 13. Future Enhancements

* Cooldown timer
* Volume control
* Per-tab toggle
* Badge counter
* Visual overlay (red flash)
* Different sounds per status code
* Popup UI instead of options page
* Regex URL matching
* Status code range support

---

## 14. Development Workflow in Cursor

### Recommended Steps

1. Create project folder
2. Add manifest.json
3. Implement background.js
4. Implement content.js
5. Implement options page
6. Load unpacked extension
7. Debug via:

   * chrome://extensions
   * Service worker console
   * Tab console

### Debugging Tips

* Inspect background service worker logs
* Add temporary console logs in filtering logic
* Check `details.statusCode` and `details.url`

---

## 15. Versioning Plan

v1:

* Basic filtering
* Sound playback
* Options page

v1.1:

* Cooldown
* Code range support

v2:

* Advanced filtering + UI improvements
