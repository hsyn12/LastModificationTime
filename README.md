# Last Modification Time

A lightweight browser extension that shows when the current webpage was last modified.

## Features

- Displays the page's last-modified date and time in the extension popup.
- Shows an approximate relative time, such as “2 days ago.”
- Reads the date from `document.lastModified`. If that value is unavailable, it checks for a `<meta http-equiv="last-modified">` tag.

## Install

1. Download or clone this repository.
2. Open your Chromium-based browser's extensions page (for Chrome, visit `chrome://extensions`).
3. Turn on **Developer mode**.
4. Select **Load unpacked** and choose this repository's folder.

## Use

Open a webpage and select the **Last Modification Time** extension icon. The popup displays the page's last-modified date and how long ago it was modified.

Some pages, including browser-internal pages, may not allow the extension to read page information. A page may also report an unavailable or inaccurate modification date, depending on how its server and document are configured.

## Project files

- `manifest.json` — extension metadata and permissions
- `content.js` — reads the page's last-modified value
- `popup.html` and `popup.js` — display and format the value
- `icons/` — extension icons
