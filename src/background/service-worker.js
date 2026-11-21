importScripts('../shared/defaults.js');

const { DEFAULT_SETTINGS } = self.QuickSelectDefaults;

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (existing) => {
    const merged = { ...DEFAULT_SETTINGS, ...(existing || {}) };
    chrome.storage.sync.set(merged);
  });
});

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object') {
    return;
  }

  if (message.type === 'OPEN_TAB') {
    const { url, background } = message;
    if (typeof url !== 'string' || !isSafeHttpUrl(url)) {
      sendResponse({ ok: false, error: 'Invalid URL' });
      return;
    }

    const createProps = {
      url,
      active: !background,
    };

    if (sender && sender.tab && typeof sender.tab.index === 'number') {
      createProps.index = sender.tab.index + 1;
      createProps.openerTabId = sender.tab.id;
    }

    chrome.tabs.create(createProps, (tab) => {
      if (chrome.runtime.lastError) {
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ ok: true, tabId: tab && tab.id });
      }
    });

    return true; // keep message channel open for async sendResponse
  }

  if (message.type === 'OPEN_OPTIONS') {
    chrome.runtime.openOptionsPage(() => {
      sendResponse({ ok: !chrome.runtime.lastError });
    });
    return true;
  }
});
