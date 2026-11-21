(function initQuickSelectMiniMenu() {
  if (window.__quickSelectMiniMenuLoaded) {
    return;
  }
  window.__quickSelectMiniMenuLoaded = true;

  const Defaults = globalThis.QuickSelectDefaults;
  if (!Defaults) {
    return;
  }

  const {
    DEFAULT_SETTINGS,
    getSearchEngineInfo,
    buildSearchUrl,
    buildTranslateUrl,
    buildDefineUrl,
    extractNavigableUrl,
    normalizeHostname,
    isSiteDisabled,
  } = Defaults;

  const ICONS = {
    hide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
      <line x1="2" y1="2" x2="22" y2="22"/>
    </svg>`,
    more: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="6" cy="12" r="1.5"/>
      <circle cx="12" cy="12" r="1.5"/>
      <circle cx="18" cy="12" r="1.5"/>
    </svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="9" y="5" width="11" height="14" rx="2.2"/>
      <path d="M6 9H5.5A2.2 2.2 0 0 0 3.3 11.2v8.6A2.2 2.2 0 0 0 5.5 22h8.3A2.2 2.2 0 0 0 16 19.8V19"/>
    </svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="5 12.5 10 17.5 19 7.5"/>
    </svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5"/>
      <line x1="15.5" y1="15.5" x2="20.5" y2="20.5"/>
    </svg>`,
    externalLink: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 4h6v6"/>
      <path d="M10 14 20 4"/>
      <path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>
    </svg>`,
    translate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m5 8 6 6"/>
      <path d="m4 14 6-6 2-3"/>
      <path d="M2 5h12"/>
      <path d="M7 2h1"/>
      <path d="m22 22-5-10-5 10"/>
      <path d="M14 18h6"/>
    </svg>`,
    define: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      <line x1="9" y1="7.5" x2="16" y2="7.5"/>
      <line x1="9" y1="11.5" x2="14" y2="11.5"/>
    </svg>`,
    speak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
    </svg>`,
    stopSpeak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2"/>
    </svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>`,
    siteOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>
    </svg>`,
    powerOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
      <line x1="12" y1="2" x2="12" y2="12"/>
    </svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="6" y1="6" x2="18" y2="18"/>
      <line x1="18" y1="6" x2="6" y2="18"/>
    </svg>`,
  };

  const STYLES = `
    :host {
      all: initial;
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      z-index: 2147483647;
      pointer-events: none;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
    }

    .qs-root {
      --qs-bg: rgba(32, 32, 32, 0.96);
      --qs-border: rgba(255, 255, 255, 0.09);
      --qs-shadow: 0 10px 28px rgba(0, 0, 0, 0.42), 0 2px 8px rgba(0, 0, 0, 0.28);
      --qs-fg: #f0f0f0;
      --qs-fg-muted: #a6a6a6;
      --qs-hover: rgba(255, 255, 255, 0.11);
      --qs-active: rgba(255, 255, 255, 0.18);
      --qs-divider: rgba(255, 255, 255, 0.09);
      --qs-success: #4ade80;
      --qs-tooltip-bg: rgba(24, 24, 24, 0.98);
      --qs-tooltip-fg: #f5f5f5;
      --qs-tooltip-border: rgba(255, 255, 255, 0.1);
    }

    .qs-root[data-theme="light"] {
      --qs-bg: rgba(255, 255, 255, 0.97);
      --qs-border: rgba(15, 23, 42, 0.09);
      --qs-shadow: 0 10px 28px rgba(15, 23, 42, 0.14), 0 2px 8px rgba(15, 23, 42, 0.08);
      --qs-fg: #1c1e21;
      --qs-fg-muted: #64748b;
      --qs-hover: rgba(15, 23, 42, 0.07);
      --qs-active: rgba(15, 23, 42, 0.13);
      --qs-divider: rgba(15, 23, 42, 0.09);
      --qs-success: #16a34a;
      --qs-tooltip-bg: rgba(28, 30, 33, 0.96);
      --qs-tooltip-fg: #ffffff;
      --qs-tooltip-border: rgba(255, 255, 255, 0.08);
    }

    .qs-pill {
      position: fixed;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 5px 4px;
      background: var(--qs-bg);
      border: 1px solid var(--qs-border);
      border-radius: 22px;
      box-shadow: var(--qs-shadow);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      pointer-events: auto;
      user-select: none;
      -webkit-user-select: none;
      opacity: 0;
      transform: translateY(4px) scale(0.95);
      transition: opacity 130ms cubic-bezier(0.2, 0, 0, 1),
                  transform 150ms cubic-bezier(0.2, 0, 0, 1);
      visibility: hidden;
      box-sizing: border-box;
    }

    .qs-pill.qs-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      visibility: visible;
    }

    .qs-pill[data-layout="horizontal"] {
      flex-direction: row;
      padding: 4px 5px;
    }

    /* In horizontal mode, put Copy and Search first for fast left-to-right scanning */
    .qs-pill[data-layout="horizontal"] .qs-btn[data-action="copy"] { order: 1; }
    .qs-pill[data-layout="horizontal"] .qs-btn[data-action="search"] { order: 2; }
    .qs-pill[data-layout="horizontal"] .qs-btn[data-action="more"] { order: 3; }
    .qs-pill[data-layout="horizontal"] .qs-btn[data-action="hide"] { order: 4; }

    .qs-btn {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      margin: 0;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--qs-fg);
      cursor: pointer;
      outline: none;
      transition: background-color 110ms ease, color 110ms ease, transform 90ms ease;
    }

    .qs-btn:hover,
    .qs-btn:focus-visible,
    .qs-btn[aria-expanded="true"] {
      background: var(--qs-hover);
    }

    .qs-btn:active {
      background: var(--qs-active);
      transform: scale(0.93);
    }

    .qs-btn.qs-copied {
      color: var(--qs-success);
    }

    .qs-btn svg {
      width: 18px;
      height: 18px;
      display: block;
      pointer-events: none;
    }

    .qs-tooltip {
      position: fixed;
      padding: 5px 9px;
      background: var(--qs-tooltip-bg);
      color: var(--qs-tooltip-fg);
      border: 1px solid var(--qs-tooltip-border);
      border-radius: 8px;
      font-size: 12px;
      font-weight: 500;
      line-height: 1.25;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      pointer-events: none;
      opacity: 0;
      transform: scale(0.96);
      transition: opacity 100ms ease, transform 100ms ease;
      visibility: hidden;
      z-index: 2;
    }

    .qs-tooltip.qs-visible {
      opacity: 1;
      transform: scale(1);
      visibility: visible;
    }

    .qs-flyout {
      position: fixed;
      min-width: 196px;
      max-width: 260px;
      padding: 6px;
      background: var(--qs-bg);
      border: 1px solid var(--qs-border);
      border-radius: 14px;
      box-shadow: var(--qs-shadow);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      pointer-events: auto;
      user-select: none;
      -webkit-user-select: none;
      opacity: 0;
      transform: scale(0.95);
      transition: opacity 120ms cubic-bezier(0.2, 0, 0, 1),
                  transform 130ms cubic-bezier(0.2, 0, 0, 1);
      visibility: hidden;
      box-sizing: border-box;
      z-index: 3;
    }

    .qs-flyout.qs-visible {
      opacity: 1;
      transform: scale(1);
      visibility: visible;
    }

    .qs-menu-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 10px;
      margin: 0;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: var(--qs-fg);
      font-family: inherit;
      font-size: 13px;
      font-weight: 450;
      line-height: 1.3;
      text-align: left;
      cursor: pointer;
      outline: none;
      box-sizing: border-box;
      transition: background-color 100ms ease;
    }

    .qs-menu-item:hover,
    .qs-menu-item:focus-visible {
      background: var(--qs-hover);
    }

    .qs-menu-item:active {
      background: var(--qs-active);
    }

    .qs-menu-item svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      opacity: 0.9;
    }

    .qs-menu-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }

    .qs-menu-divider {
      height: 1px;
      margin: 5px 6px;
      background: var(--qs-divider);
    }

    @media (prefers-reduced-motion: reduce) {
      .qs-pill,
      .qs-flyout,
      .qs-tooltip,
      .qs-btn {
        transition: none;
      }
    }
  `;

  let settings = { ...DEFAULT_SETTINGS };
  let hostEl = null;
  let shadowRoot = null;
  let rootEl = null;
  let pillEl = null;
  let flyoutEl = null;
  let tooltipEl = null;

  let isVisible = false;
  let activeFlyout = null; // 'more' | 'hide' | null
  let currentSelectionText = '';
  let lastMousePos = { x: 0, y: 0 };
  let openScrollPos = { x: 0, y: 0 };
  let showTimer = null;
  let copyFeedbackTimer = null;
  let tooltipTimer = null;
  let isSpeaking = false;

  const systemDarkQuery = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function resolveTheme(themeSetting) {
    if (themeSetting === 'light') return 'light';
    if (themeSetting === 'auto') {
      return systemDarkQuery && systemDarkQuery.matches ? 'dark' : 'light';
    }
    return 'dark';
  }

  function isEnabledHere() {
    if (!settings.enabled) return false;
    const host = window.location.hostname;
    if (host && isSiteDisabled(host, settings.disabledSites)) {
      return false;
    }
    return true;
  }

  function loadSettings() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
        settings = { ...DEFAULT_SETTINGS, ...(stored || {}) };
        applySettingsToUi();
      });

      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'sync') return;
        for (const [key, { newValue }] of Object.entries(changes)) {
          settings[key] = newValue;
        }
        applySettingsToUi();
        if (!isEnabledHere()) {
          hideMenu();
        }
      });
    }
  }

  function saveSettingPatch(patch) {
    settings = { ...settings, ...patch };
    applySettingsToUi();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set(patch);
    }
  }

  function openTab(url, background) {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage(
        { type: 'OPEN_TAB', url, background: Boolean(background) },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.ok) {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
        }
      );
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function openSettings() {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
    }
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below when Clipboard API is blocked (e.g., non-HTTPS or iframe)
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);

      const previousSelection = document.getSelection();
      const savedRanges = [];
      if (previousSelection) {
        for (let i = 0; i < previousSelection.rangeCount; i += 1) {
          savedRanges.push(previousSelection.getRangeAt(i).cloneRange());
        }
      }

      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);

      if (previousSelection && savedRanges.length > 0) {
        previousSelection.removeAllRanges();
        savedRanges.forEach((range) => previousSelection.addRange(range));
      }

      return copied;
    } catch {
      return false;
    }
  }

  function ensureDom() {
    if (hostEl) return;

    hostEl = document.createElement('quick-select-mini-menu');
    hostEl.setAttribute('data-quick-select-host', 'true');
    shadowRoot = hostEl.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = STYLES;
    shadowRoot.appendChild(styleEl);

    rootEl = document.createElement('div');
    rootEl.className = 'qs-root';
    rootEl.setAttribute('data-theme', resolveTheme(settings.theme));

    pillEl = document.createElement('div');
    pillEl.className = 'qs-pill';
    pillEl.setAttribute('role', 'toolbar');
    pillEl.setAttribute('aria-label', 'Quick text actions');
    pillEl.setAttribute('data-layout', settings.layout || 'vertical');

    const buttons = [
      { action: 'hide', icon: ICONS.hide, label: 'Hide menu' },
      { action: 'more', icon: ICONS.more, label: 'More actions' },
      { action: 'copy', icon: ICONS.copy, label: 'Copy' },
      { action: 'search', icon: ICONS.search, label: getSearchButtonLabel() },
    ];

    for (const def of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qs-btn';
      btn.dataset.action = def.action;
      btn.setAttribute('aria-label', def.label);
      btn.innerHTML = def.icon;

      btn.addEventListener('mouseenter', () => scheduleTooltip(btn));
      btn.addEventListener('mouseleave', hideTooltip);
      btn.addEventListener('focus', () => showTooltipNow(btn));
      btn.addEventListener('blur', hideTooltip);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handlePillAction(def.action, btn);
      });

      pillEl.appendChild(btn);
    }

    flyoutEl = document.createElement('div');
    flyoutEl.className = 'qs-flyout';
    flyoutEl.setAttribute('role', 'menu');

    tooltipEl = document.createElement('div');
    tooltipEl.className = 'qs-tooltip';
    tooltipEl.setAttribute('role', 'tooltip');

    // Keep text selection intact when pressing buttons in our mini menu
    const preventSelectionLoss = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    pillEl.addEventListener('mousedown', preventSelectionLoss);
    flyoutEl.addEventListener('mousedown', preventSelectionLoss);

    rootEl.appendChild(pillEl);
    rootEl.appendChild(flyoutEl);
    rootEl.appendChild(tooltipEl);
    shadowRoot.appendChild(rootEl);

    const mountTarget = document.documentElement || document.body;
    if (mountTarget) {
      mountTarget.appendChild(hostEl);
    }
  }

  function getSearchButtonLabel() {
    const engine = getSearchEngineInfo(settings);
    return `Search on ${engine.name}`;
  }

  function applySettingsToUi() {
    if (!rootEl || !pillEl) return;
    rootEl.setAttribute('data-theme', resolveTheme(settings.theme));
    pillEl.setAttribute('data-layout', settings.layout || 'vertical');

    const searchBtn = pillEl.querySelector('[data-action="search"]');
    if (searchBtn) {
      searchBtn.setAttribute('aria-label', getSearchButtonLabel());
    }
  }

  function scheduleTooltip(btn, customText) {
    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => {
      showTooltipNow(btn, customText);
    }, 240);
  }

  function showTooltipNow(btn, customText) {
    if (!tooltipEl || !isVisible || activeFlyout) return;
    const label = customText || btn.getAttribute('aria-label');
    if (!label) return;

    tooltipEl.textContent = label;
    tooltipEl.classList.add('qs-visible');

    const btnRect = btn.getBoundingClientRect();
    const tipW = tooltipEl.offsetWidth || 80;
    const tipH = tooltipEl.offsetHeight || 26;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 8;

    let left;
    let top;

    if (settings.layout === 'horizontal') {
      left = btnRect.left + btnRect.width / 2 - tipW / 2;
      top = btnRect.top - tipH - gap;
      if (top < 8) {
        top = btnRect.bottom + gap;
      }
    } else {
      left = btnRect.right + gap;
      top = btnRect.top + btnRect.height / 2 - tipH / 2;
      if (left + tipW > vw - 8) {
        left = btnRect.left - tipW - gap;
      }
    }

    left = Math.max(8, Math.min(vw - tipW - 8, left));
    top = Math.max(8, Math.min(vh - tipH - 8, top));

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function hideTooltip() {
    clearTimeout(tooltipTimer);
    if (tooltipEl) {
      tooltipEl.classList.remove('qs-visible');
    }
  }

  function setExpandedState(action) {
    if (!pillEl) return;
    pillEl.querySelectorAll('.qs-btn').forEach((btn) => {
      btn.setAttribute(
        'aria-expanded',
        btn.dataset.action === action ? 'true' : 'false'
      );
    });
  }

  function closeFlyout() {
    activeFlyout = null;
    setExpandedState(null);
    if (flyoutEl) {
      flyoutEl.classList.remove('qs-visible');
    }
  }

  function openFlyout(type, anchorBtn) {
    if (activeFlyout === type) {
      closeFlyout();
      return;
    }

    hideTooltip();
    activeFlyout = type;
    setExpandedState(type);
    flyoutEl.innerHTML = '';

    const items = buildFlyoutItems(type);
    for (const item of items) {
      if (item.divider) {
        const div = document.createElement('div');
        div.className = 'qs-menu-divider';
        flyoutEl.appendChild(div);
        continue;
      }

      const menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.className = 'qs-menu-item';
      menuBtn.setAttribute('role', 'menuitem');
      menuBtn.innerHTML = `${item.icon}<span class="qs-menu-label"></span>`;
      menuBtn.querySelector('.qs-menu-label').textContent = item.label;
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        item.onClick();
      });
      flyoutEl.appendChild(menuBtn);
    }

    // Measure & place flyout beside pill without clipping
    flyoutEl.style.left = '-9999px';
    flyoutEl.style.top = '-9999px';
    flyoutEl.classList.add('qs-visible');

    const pillRect = pillEl.getBoundingClientRect();
    const anchorRect = anchorBtn.getBoundingClientRect();
    const flyW = flyoutEl.offsetWidth || 210;
    const flyH = flyoutEl.offsetHeight || 160;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 8;

    let left;
    let top;

    if (settings.layout === 'horizontal') {
      left = anchorRect.left + anchorRect.width / 2 - flyW / 2;
      top = pillRect.bottom + gap;
      if (top + flyH > vh - 8) {
        top = pillRect.top - flyH - gap;
      }
    } else {
      left = pillRect.right + gap;
      top = anchorRect.top - 6;
      if (left + flyW > vw - 8) {
        left = pillRect.left - flyW - gap;
      }
    }

    left = Math.max(8, Math.min(vw - flyW - 8, left));
    top = Math.max(8, Math.min(vh - flyH - 8, top));

    flyoutEl.style.left = `${Math.round(left)}px`;
    flyoutEl.style.top = `${Math.round(top)}px`;
  }

  function toggleReadAloud(text) {
    if (!('speechSynthesis' in window)) {
      closeFlyout();
      return;
    }

    if (isSpeaking || window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      closeFlyout();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    isSpeaking = true;
    utterance.onend = () => {
      isSpeaking = false;
    };
    utterance.onerror = () => {
      isSpeaking = false;
    };
    window.speechSynthesis.speak(utterance);
    closeFlyout();
  }

  function buildFlyoutItems(type) {
    const text = currentSelectionText;

    if (type === 'hide') {
      const host = normalizeHostname(window.location.hostname);
      const items = [];
      if (host) {
        items.push({
          icon: ICONS.siteOff,
          label: `Hide on ${host}`,
          onClick: () => {
            const next = Array.isArray(settings.disabledSites)
              ? [...settings.disabledSites]
              : [];
            if (!isSiteDisabled(host, next)) {
              next.push(host);
            }
            saveSettingPatch({ disabledSites: next });
            hideMenu();
          },
        });
      }
      items.push({
        icon: ICONS.powerOff,
        label: 'Disable mini menu',
        onClick: () => {
          saveSettingPatch({ enabled: false });
          hideMenu();
        },
      });
      items.push({ divider: true });
      items.push({
        icon: ICONS.close,
        label: 'Dismiss',
        onClick: () => {
          hideMenu();
        },
      });
      return items;
    }

    // 'more' actions menu
    const items = [];
    const navigableUrl = extractNavigableUrl(text);
    if (navigableUrl) {
      let hostLabel = navigableUrl;
      try {
        hostLabel = new URL(navigableUrl).hostname;
      } catch {
        // keep full url
      }
      items.push({
        icon: ICONS.externalLink,
        label: `Open ${hostLabel}`,
        onClick: () => {
          openTab(navigableUrl, settings.openInBackground);
          hideMenu();
        },
      });
    }

    items.push({
      icon: ICONS.translate,
      label: 'Translate',
      onClick: () => {
        openTab(buildTranslateUrl(text), settings.openInBackground);
        hideMenu();
      },
    });

    items.push({
      icon: ICONS.define,
      label: 'Define',
      onClick: () => {
        openTab(buildDefineUrl(text), settings.openInBackground);
        hideMenu();
      },
    });

    if ('speechSynthesis' in window) {
      const speakingNow = isSpeaking || window.speechSynthesis.speaking;
      items.push({
        icon: speakingNow ? ICONS.stopSpeak : ICONS.speak,
        label: speakingNow ? 'Stop reading' : 'Read aloud',
        onClick: () => toggleReadAloud(text),
      });
    }

    items.push({ divider: true });
    items.push({
      icon: ICONS.settings,
      label: 'Settings',
      onClick: () => {
        openSettings();
        hideMenu();
      },
    });

    return items;
  }

  async function handlePillAction(action, btn) {
    const text = currentSelectionText;
    if (!text) {
      hideMenu();
      return;
    }

    if (action === 'copy') {
      closeFlyout();
      const ok = await copyTextToClipboard(text);
      if (ok) {
        btn.classList.add('qs-copied');
        btn.innerHTML = ICONS.check;
        showTooltipNow(btn, 'Copied');
        clearTimeout(copyFeedbackTimer);
        copyFeedbackTimer = setTimeout(() => {
          btn.classList.remove('qs-copied');
          btn.innerHTML = ICONS.copy;
          if (!activeFlyout) {
            hideMenu();
          }
        }, 720);
      }
      return;
    }

    if (action === 'search') {
      const url = buildSearchUrl(text, settings);
      openTab(url, settings.openInBackground);
      hideMenu();
      return;
    }

    if (action === 'more') {
      openFlyout('more', btn);
      return;
    }

    if (action === 'hide') {
      openFlyout('hide', btn);
    }
  }

  function isPasswordInput(el) {
    return (
      el &&
      el.tagName === 'INPUT' &&
      typeof el.type === 'string' &&
      el.type.toLowerCase() === 'password'
    );
  }

  function isTextInputElement(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') {
      const type = (el.type || 'text').toLowerCase();
      return ['text', 'search', 'url', 'email', 'tel'].includes(type);
    }
    return false;
  }

  function getSelectionSnapshot() {
    const activeEl = document.activeElement;
    if (isPasswordInput(activeEl)) {
      return null;
    }

    // Check <input> / <textarea> selection
    if (isTextInputElement(activeEl)) {
      if (!settings.showInInputs) {
        return null;
      }
      const start = activeEl.selectionStart;
      const end = activeEl.selectionEnd;
      if (typeof start === 'number' && typeof end === 'number' && end > start) {
        const text = activeEl.value.slice(start, end).trim();
        if (!text) return null;

        const elRect = activeEl.getBoundingClientRect();
        // Use mouse position clamped inside the input bounds as anchor
        const anchorX = Math.max(
          elRect.left,
          Math.min(elRect.right, lastMousePos.x || elRect.left + 12)
        );
        const anchorY = Math.max(
          elRect.top,
          Math.min(elRect.bottom, lastMousePos.y || elRect.top)
        );
        return {
          text,
          rect: {
            left: anchorX,
            right: anchorX,
            top: anchorY - 12,
            bottom: anchorY + 12,
            width: 0,
            height: 24,
          },
        };
      }
      return null;
    }

    // Standard DOM selection (and contenteditable)
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      return null;
    }

    if (!settings.showInInputs && activeEl && activeEl.isContentEditable) {
      return null;
    }

    const text = selection.toString().trim();
    if (!text) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const boundingRect = range.getBoundingClientRect();
    const clientRects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 0 || r.height > 0
    );

    if (
      clientRects.length === 0 &&
      boundingRect.width === 0 &&
      boundingRect.height === 0
    ) {
      return null;
    }

    // Pick the first visible line rect (matches Edge placing the pill above the start of selection),
    // falling back to a visible rect near the mouse if the start scrolled off-screen.
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let anchorRect = clientRects[0] || boundingRect;

    const isRectOnScreen = (r) =>
      r.bottom >= 0 && r.top <= vh && r.right >= 0 && r.left <= vw;

    if (!isRectOnScreen(anchorRect)) {
      const visibleRect = clientRects.find(isRectOnScreen);
      if (visibleRect) {
        anchorRect = visibleRect;
      } else {
        anchorRect = {
          left: lastMousePos.x,
          right: lastMousePos.x,
          top: lastMousePos.y - 10,
          bottom: lastMousePos.y + 10,
          width: 0,
          height: 20,
        };
      }
    }

    return { text, rect: anchorRect };
  }

  function positionPill(anchorRect) {
    const menuW = pillEl.offsetWidth || (settings.layout === 'horizontal' ? 160 : 46);
    const menuH = pillEl.offsetHeight || (settings.layout === 'horizontal' ? 46 : 160);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 10;

    let left = anchorRect.left + 6;
    let top = anchorRect.top - menuH - gap;

    // If not enough room above the selection, flip cleanly below it
    if (top < 8) {
      top = anchorRect.bottom + gap;
    }

    // Clamp strictly inside viewport
    left = Math.max(8, Math.min(vw - menuW - 8, left));
    top = Math.max(8, Math.min(vh - menuH - 8, top));

    pillEl.style.left = `${Math.round(left)}px`;
    pillEl.style.top = `${Math.round(top)}px`;
  }

  function showMenu(snapshot) {
    ensureDom();
    applySettingsToUi();
    closeFlyout();
    hideTooltip();

    // Reset copy icon if previous copy feedback was mid-flight
    clearTimeout(copyFeedbackTimer);
    const copyBtn = pillEl.querySelector('[data-action="copy"]');
    if (copyBtn) {
      copyBtn.classList.remove('qs-copied');
      copyBtn.innerHTML = ICONS.copy;
    }

    currentSelectionText = snapshot.text;
    openScrollPos = { x: window.scrollX, y: window.scrollY };

    // Position before revealing so entrance animation happens in place
    positionPill(snapshot.rect);
    pillEl.classList.add('qs-visible');
    isVisible = true;
  }

  function hideMenu() {
    clearTimeout(showTimer);
    clearTimeout(copyFeedbackTimer);
    hideTooltip();
    closeFlyout();
    currentSelectionText = '';
    if (pillEl) {
      pillEl.classList.remove('qs-visible');
    }
    isVisible = false;
  }

  function isEventInsideHost(event) {
    if (!hostEl) return false;
    if (event.target === hostEl) return true;
    if (typeof event.composedPath === 'function') {
      return event.composedPath().includes(hostEl);
    }
    return false;
  }

  function scheduleCheckSelection() {
    clearTimeout(showTimer);
    showTimer = setTimeout(() => {
      if (!isEnabledHere()) {
        hideMenu();
        return;
      }
      const snapshot = getSelectionSnapshot();
      if (snapshot) {
        showMenu(snapshot);
      } else if (isVisible) {
        hideMenu();
      }
    }, 16);
  }

  document.addEventListener(
    'mousedown',
    (e) => {
      if (isEventInsideHost(e)) return;
      if (isVisible) {
        hideMenu();
      }
    },
    true
  );

  document.addEventListener(
    'mouseup',
    (e) => {
      if (e.button !== 0) return;
      if (isEventInsideHost(e)) return;
      lastMousePos = { x: e.clientX, y: e.clientY };
      scheduleCheckSelection();
    },
    true
  );

  document.addEventListener(
    'keyup',
    (e) => {
      if (e.key === 'Escape') {
        if (isVisible) {
          hideMenu();
        }
        return;
      }

      if (
        e.shiftKey &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
          e.key
        )
      ) {
        scheduleCheckSelection();
      }
    },
    true
  );

  document.addEventListener(
    'selectionchange',
    () => {
      if (!isVisible) return;
      const sel = window.getSelection();
      const activeEl = document.activeElement;
      const hasInputSelection =
        isTextInputElement(activeEl) &&
        typeof activeEl.selectionStart === 'number' &&
        activeEl.selectionEnd > activeEl.selectionStart;

      const hasDomSelection = sel && !sel.isCollapsed && sel.toString().trim().length > 0;
      if (!hasDomSelection && !hasInputSelection) {
        hideMenu();
      }
    },
    true
  );

  document.addEventListener(
    'contextmenu',
    (e) => {
      if (isVisible && !isEventInsideHost(e)) {
        hideMenu();
      }
    },
    true
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!isVisible) return;
      const dx = Math.abs(window.scrollX - openScrollPos.x);
      const dy = Math.abs(window.scrollY - openScrollPos.y);
      if (dx > 16 || dy > 16) {
        hideMenu();
      }
    },
    true
  );

  window.addEventListener('resize', () => {
    if (isVisible) {
      hideMenu();
    }
  });

  if (systemDarkQuery && typeof systemDarkQuery.addEventListener === 'function') {
    systemDarkQuery.addEventListener('change', () => {
      if (settings.theme === 'auto') {
        applySettingsToUi();
      }
    });
  }

  loadSettings();
})();
