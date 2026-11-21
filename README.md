# Quick Select — Edge-Style Mini Menu for Chrome

A lightweight Manifest V3 Chrome extension that brings Microsoft Edge's floating text-selection mini menu to Google Chrome.

## Features

- **Edge-style floating pill** right above your selected text (vertical pill by default, or switchable to horizontal).
- **Quick Copy** — one-click copy to clipboard with instant checkmark confirmation (includes automatic fallback for non-HTTPS pages).
- **Search on Google** — opens a new tab right next to your active tab (configurable to Google, Bing, DuckDuckGo, Perplexity, YouTube, Wikipedia, or any custom `%s` search URL).
- **More actions (`...`)** — Translate, Define, Read Aloud (Web Speech API), smart **Open Link** detection when selecting a URL, and quick access to Settings.
- **Hide menu (`eye-off`)** — hide on the current site, disable globally, or dismiss.
- **Shadow DOM isolated** — page styles never break the menu, and the menu never affects any webpage.
- **Dark, Light, and Auto themes** + live syncing across all open tabs.
- **Privacy-friendly** — only requests `storage` and `activeTab` permissions, never runs on password fields.

## Installation (Chrome)

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Turn on **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select this project folder (`d:\projects\price-extension`).
5. Highlight any text on any webpage to see the floating mini menu appear.

## Project Structure

- `manifest.json` — Chrome Extension Manifest V3 configuration.
- `src/shared/defaults.js` — Shared default settings, search engines, and URL/hostname utilities.
- `src/content/content.js` — Text selection detection, Shadow DOM mini menu, tooltips, flyouts, and actions.
- `src/background/service-worker.js` — Opens search/translate/link tabs cleanly next to the current tab.
- `src/popup/` — Toolbar popup and options UI for customizing layout, theme, search engine, and per-site exclusions.
- `icons/` — Extension icons (16, 32, 48, 128 px).
