(function initDefaults(root) {
  const SEARCH_ENGINES = {
    google: {
      id: 'google',
      name: 'Google',
      urlTemplate: 'https://www.google.com/search?q=%s',
    },
    bing: {
      id: 'bing',
      name: 'Bing',
      urlTemplate: 'https://www.bing.com/search?q=%s',
    },
    duckduckgo: {
      id: 'duckduckgo',
      name: 'DuckDuckGo',
      urlTemplate: 'https://duckduckgo.com/?q=%s',
    },
    perplexity: {
      id: 'perplexity',
      name: 'Perplexity',
      urlTemplate: 'https://www.perplexity.ai/search?q=%s',
    },
    youtube: {
      id: 'youtube',
      name: 'YouTube',
      urlTemplate: 'https://www.youtube.com/results?search_query=%s',
    },
    wikipedia: {
      id: 'wikipedia',
      name: 'Wikipedia',
      urlTemplate: 'https://en.wikipedia.org/wiki/Special:Search?search=%s',
    },
    custom: {
      id: 'custom',
      name: 'Custom',
      urlTemplate: 'https://www.google.com/search?q=%s',
    },
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    theme: 'dark', // 'dark' | 'light' | 'auto'
    layout: 'vertical', // 'vertical' | 'horizontal'
    searchEngine: 'google',
    customSearchUrl: 'https://www.google.com/search?q=%s',
    openInBackground: false,
    showInInputs: true,
    disabledSites: [],
  };

  function getSearchEngineInfo(settings) {
    const merged = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    const preset = SEARCH_ENGINES[merged.searchEngine] || SEARCH_ENGINES.google;
    if (merged.searchEngine === 'custom') {
      const template =
        typeof merged.customSearchUrl === 'string' &&
        merged.customSearchUrl.trim().length > 0
          ? merged.customSearchUrl.trim()
          : SEARCH_ENGINES.google.urlTemplate;
      return {
        id: 'custom',
        name: 'Custom Search',
        urlTemplate: template,
      };
    }
    return preset;
  }

  function buildSearchUrl(query, settings) {
    const engine = getSearchEngineInfo(settings);
    const encoded = encodeURIComponent(query.trim());
    if (engine.urlTemplate.includes('%s')) {
      return engine.urlTemplate.replace(/%s/g, encoded);
    }
    return `${engine.urlTemplate}${encoded}`;
  }

  function buildTranslateUrl(text) {
    return `https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(
      text.trim()
    )}&op=translate`;
  }

  function buildDefineUrl(text) {
    return `https://www.google.com/search?q=${encodeURIComponent(
      `define ${text.trim()}`
    )}`;
  }

  /**
   * Checks whether selected text looks like a navigable HTTP(S) URL or domain.
   * Returns a normalized URL string or null.
   */
  function extractNavigableUrl(text) {
    if (!text) return null;
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > 2048 || /\s/.test(trimmed)) {
      return null;
    }

    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          return parsed.href;
        }
      } catch {
        return null;
      }
      return null;
    }

    // Match bare domains like example.com/path or sub.domain.org
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?$/i.test(trimmed)) {
      const tld = trimmed.split('/')[0].split('.').pop();
      if (tld && tld.length >= 2 && /^[a-z]+$/i.test(tld)) {
        try {
          const parsed = new URL(`https://${trimmed}`);
          return parsed.href;
        } catch {
          return null;
        }
      }
    }

    return null;
  }

  function normalizeHostname(hostname) {
    return (hostname || '').toLowerCase().replace(/^www\./, '');
  }

  function isSiteDisabled(hostname, disabledSites) {
    if (!hostname || !Array.isArray(disabledSites)) return false;
    const normalized = normalizeHostname(hostname);
    return disabledSites.some(
      (site) => normalizeHostname(site) === normalized
    );
  }

  const api = {
    SEARCH_ENGINES,
    DEFAULT_SETTINGS,
    getSearchEngineInfo,
    buildSearchUrl,
    buildTranslateUrl,
    buildDefineUrl,
    extractNavigableUrl,
    normalizeHostname,
    isSiteDisabled,
  };

  root.QuickSelectDefaults = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : self);
