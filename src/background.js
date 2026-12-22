if (!globalThis.CU_UNCLUTTER_CONFIG && typeof importScripts === 'function') {
  importScripts('/src/config.js');
}

const { DEFAULT_SETTINGS } = globalThis.CU_UNCLUTTER_CONFIG;

async function updateBadge(masterEnabled) {
  await chrome.action.setBadgeText({ text: masterEnabled ? '' : 'OFF' });
  if (!masterEnabled) {
    await chrome.action.setBadgeBackgroundColor({ color: '#6b7280' });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  await chrome.storage.sync.set(current);
  await updateBadge(current.masterEnabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const current = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  await updateBadge(current.masterEnabled);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.masterEnabled) {
    updateBadge(Boolean(changes.masterEnabled.newValue));
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-unclutter') return;

  const { masterEnabled, shortcutEnabled } = await chrome.storage.sync.get({
    masterEnabled: DEFAULT_SETTINGS.masterEnabled,
    shortcutEnabled: DEFAULT_SETTINGS.shortcutEnabled,
  });
  if (!shortcutEnabled) return;

  const next = !masterEnabled;
  await chrome.storage.sync.set({ masterEnabled: next });
  await updateBadge(next);
});
