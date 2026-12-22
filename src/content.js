(() => {
  const { MASTER_CLASS, HIDDEN_ATTR, FEATURES, DEFAULT_SETTINGS } =
    globalThis.CU_UNCLUTTER_CONFIG;

  /**
   * Regras opcionais para casos em que CSS puro não basta (ex: match por texto visível).
   * Nunca remova nós do DOM; apenas marque-os para o CSS ocultar.
   *
   * Exemplo:
   * {
   *   featureKey: 'cleanSidebar',
   *   selector: 'button, a',
   *   textIncludes: 'Upgrade',
   * }
   */
  const TEXT_HIDE_RULES = [
    {
      featureKey: 'hideAi',
      selector: 'cu-task-view-section-header > div > span',
      textIncludes: 'Sugerir',
    },
    {
      featureKey: 'hideAi',
      selector: 'cu-task-view-section-header > div > span',
      textIncludes: 'Suggest',
    },
  ];

  const BREADCRUMB_PROXY_CLASS = 'cu-unclutter-breadcrumb-proxy';
  const BREADCRUMB_SOURCE_SELECTOR =
    'cu-task-view-header cu-task-view-breadcrumbs a:first-of-type';
  const PILL_CONTAINER_SELECTOR =
    'cu-task-hero-section > div:first-of-type cu-pill-button-section > div';
  const OPEN_OVERLAY_SELECTOR =
    '.cu-dropdown_open, [role="menu"], [role="listbox"]';

  let currentSettings = { ...DEFAULT_SETTINGS };
  let scheduledScan = false;

  function applyClasses(settings) {
    const root = document.documentElement;
    if (!root) return;

    root.classList.toggle(MASTER_CLASS, Boolean(settings.masterEnabled));
    for (const feature of FEATURES) {
      root.classList.toggle(feature.className, Boolean(settings[feature.key]));
    }
  }

  function applyTextRules() {
    if (TEXT_HIDE_RULES.length === 0 || !document.body) return;

    for (const rule of TEXT_HIDE_RULES) {
      const elements = document.querySelectorAll(rule.selector);
      for (const el of elements) {
        const text = el.textContent?.trim();
        if (text && text.includes(rule.textIncludes)) {
          el.setAttribute(HIDDEN_ATTR, rule.featureKey);
        }
      }
    }
  }

  function syncBreadcrumbProxies() {
    for (const taskView of document.querySelectorAll('cu-task-view')) {
      const sourceLink = taskView.querySelector(BREADCRUMB_SOURCE_SELECTOR);
      const pillContainer = taskView.querySelector(PILL_CONTAINER_SELECTOR);
      if (!sourceLink || !pillContainer) continue;

      let proxy = pillContainer.querySelector(
        `:scope > a.${BREADCRUMB_PROXY_CLASS}`
      );
      if (!proxy) {
        proxy = document.createElement('a');
        proxy.className = BREADCRUMB_PROXY_CLASS;
        proxy.addEventListener('click', (event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
            return;
          }
          const currentSource = taskView.querySelector(BREADCRUMB_SOURCE_SELECTOR);
          if (!currentSource) return;
          event.preventDefault();
          currentSource.click();
        });
        pillContainer.append(proxy);
      }

      const nextText = sourceLink.textContent?.trim() || '';
      const nextHref = sourceLink.getAttribute('href') || '#';
      if (proxy.textContent !== nextText) {
        proxy.textContent = nextText;
      }
      if (proxy.getAttribute('href') !== nextHref) {
        proxy.setAttribute('href', nextHref);
      }
      if (nextText && proxy.title !== nextText) {
        proxy.title = nextText;
      }
    }
  }

  function applyDomEnhancements() {
    applyTextRules();
    syncBreadcrumbProxies();
  }

  function scheduleDomScan() {
    if (scheduledScan) return;
    scheduledScan = true;
    requestAnimationFrame(() => {
      scheduledScan = false;
      applyDomEnhancements();
    });
  }

  function isTaskModalEscBlocked(event) {
    if (event.key !== 'Escape' && event.code !== 'Escape') return false;
    if (!currentSettings.masterEnabled || !currentSettings.disableTaskEsc) {
      return false;
    }
    if (!document.body?.classList.contains('task-modal-open')) return false;
    if (document.querySelector(OPEN_OVERLAY_SELECTOR)) return false;
    return true;
  }

  function handleEscapeKey(event) {
    if (!isTaskModalEscBlocked(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function setupObserver() {
    const start = () => {
      if (!document.body) return;
      applyDomEnhancements();
      const observer = new MutationObserver(scheduleDomScan);
      observer.observe(document.body, { childList: true, subtree: true });
    };

    if (document.body) {
      start();
    } else {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    }
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, (settings) => {
    currentSettings = { ...DEFAULT_SETTINGS, ...settings };
    applyClasses(currentSettings);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'sync') return;
    for (const [key, change] of Object.entries(changes)) {
      currentSettings[key] = change.newValue;
    }
    applyClasses(currentSettings);
  });

  window.addEventListener('keydown', handleEscapeKey, true);
  window.addEventListener('keyup', handleEscapeKey, true);

  setupObserver();
})();
