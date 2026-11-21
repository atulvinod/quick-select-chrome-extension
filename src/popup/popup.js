(function initPopup() {
  const {
    DEFAULT_SETTINGS,
    normalizeHostname,
    isSiteDisabled,
  } = globalThis.QuickSelectDefaults;

  const toggleEnabled = document.getElementById('toggle-enabled');
  const settingsBody = document.getElementById('settings-body');
  const currentSiteCard = document.getElementById('current-site-card');
  const currentSiteHost = document.getElementById('current-site-host');
  const toggleCurrentSite = document.getElementById('toggle-current-site');
  const selectEngine = document.getElementById('select-engine');
  const customUrlField = document.getElementById('custom-url-field');
  const inputCustomUrl = document.getElementById('input-custom-url');
  const toggleBackground = document.getElementById('toggle-background');
  const toggleInputs = document.getElementById('toggle-inputs');
  const disabledSitesCard = document.getElementById('disabled-sites-card');
  const disabledSitesList = document.getElementById('disabled-sites-list');
  const clearDisabledSitesBtn = document.getElementById('clear-disabled-sites');
  const segmentedBtns = document.querySelectorAll('.seg-btn');

  let settings = { ...DEFAULT_SETTINGS };
  let activeHost = '';

  function savePatch(patch) {
    settings = { ...settings, ...patch };
    render();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set(patch);
    }
  }

  function render() {
    toggleEnabled.checked = Boolean(settings.enabled);
    settingsBody.classList.toggle('is-disabled', !settings.enabled);

    segmentedBtns.forEach((btn) => {
      const key = btn.dataset.setting;
      const val = btn.dataset.value;
      const isActive = settings[key] === val;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
    });

    selectEngine.value = settings.searchEngine || 'google';
    const isCustom = selectEngine.value === 'custom';
    customUrlField.hidden = !isCustom;
    if (document.activeElement !== inputCustomUrl) {
      inputCustomUrl.value =
        settings.customSearchUrl || DEFAULT_SETTINGS.customSearchUrl;
    }

    toggleBackground.checked = Boolean(settings.openInBackground);
    toggleInputs.checked = Boolean(settings.showInInputs);

    if (activeHost) {
      currentSiteCard.hidden = false;
      currentSiteHost.textContent = activeHost;
      toggleCurrentSite.checked = !isSiteDisabled(
        activeHost,
        settings.disabledSites
      );
    } else {
      currentSiteCard.hidden = true;
    }

    const disabledList = Array.isArray(settings.disabledSites)
      ? settings.disabledSites
      : [];
    disabledSitesCard.hidden = disabledList.length === 0;
    disabledSitesList.innerHTML = '';

    for (const site of disabledList) {
      const li = document.createElement('li');
      li.className = 'site-item';

      const span = document.createElement('span');
      span.textContent = site;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-site-btn';
      removeBtn.setAttribute('aria-label', `Re-enable on ${site}`);
      removeBtn.title = `Re-enable on ${site}`;
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        const next = disabledList.filter(
          (entry) => normalizeHostname(entry) !== normalizeHostname(site)
        );
        savePatch({ disabledSites: next });
      });

      li.appendChild(span);
      li.appendChild(removeBtn);
      disabledSitesList.appendChild(li);
    }
  }

  toggleEnabled.addEventListener('change', () => {
    savePatch({ enabled: toggleEnabled.checked });
  });

  toggleCurrentSite.addEventListener('change', () => {
    if (!activeHost) return;
    const currentList = Array.isArray(settings.disabledSites)
      ? [...settings.disabledSites]
      : [];
    const normalized = normalizeHostname(activeHost);

    if (toggleCurrentSite.checked) {
      const next = currentList.filter(
        (site) => normalizeHostname(site) !== normalized
      );
      savePatch({ disabledSites: next });
    } else if (!isSiteDisabled(normalized, currentList)) {
      currentList.push(normalized);
      savePatch({ disabledSites: currentList });
    }
  });

  segmentedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.setting;
      const val = btn.dataset.value;
      savePatch({ [key]: val });
    });
  });

  selectEngine.addEventListener('change', () => {
    savePatch({ searchEngine: selectEngine.value });
  });

  inputCustomUrl.addEventListener('input', () => {
    savePatch({ customSearchUrl: inputCustomUrl.value });
  });

  toggleBackground.addEventListener('change', () => {
    savePatch({ openInBackground: toggleBackground.checked });
  });

  toggleInputs.addEventListener('change', () => {
    savePatch({ showInInputs: toggleInputs.checked });
  });

  clearDisabledSitesBtn.addEventListener('click', () => {
    savePatch({ disabledSites: [] });
  });

  function detectActiveSite() {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs && tabs[0];
        if (tab && typeof tab.url === 'string') {
          try {
            const parsed = new URL(tab.url);
            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
              activeHost = normalizeHostname(parsed.hostname);
              render();
            }
          } catch {
            // ignore non-standard URLs like chrome://
          }
        }
      });
    }
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
      settings = { ...DEFAULT_SETTINGS, ...(stored || {}) };
      render();
    });
  } else {
    render();
  }

  detectActiveSite();
})();
