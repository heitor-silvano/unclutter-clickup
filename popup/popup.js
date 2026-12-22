const { FEATURES, DEFAULT_SETTINGS } = globalThis.CU_UNCLUTTER_CONFIG;
const { extractSettings, serializeProfile, parseProfileYaml } =
  globalThis.CU_UNCLUTTER_YAML;

const TRANSLATIONS = {
  pt: {
    htmlLang: 'pt-BR',
    masterTitle: 'Ligar/Desligar limpeza',
    langTitle: 'Idioma',
    shortcutTitle: 'Atalho rápido',
    shortcutEditTitle: 'Alterar atalho',
    shortcutPlaceholder: 'Pressione o atalho...',
    shortcutNone: 'Sem atalho',
    shortcutInvalid: 'Use Ctrl/Alt + tecla (ou F1-F12)',
    settingsBtn: 'Configurações',
    backBtn: 'Voltar',
    settingsTitle: 'Configurações',
    profilesSection: 'Perfis',
    defaultProfileName: 'Padrão',
    newProfileTitle: 'Novo perfil',
    deleteProfileTitle: 'Excluir perfil',
    yamlEditorLabel: 'YAML',
    copyYaml: 'Copiar',
    yamlCopied: 'YAML copiado.',
    yamlErrorEmpty: 'O conteúdo YAML está vazio.',
    yamlErrorSyntax: 'Erro de sintaxe YAML na linha {line}.',
    yamlErrorValue: 'Valor inválido para "{key}" na linha {line}.',
    yamlErrorUnknownKey: 'Chave desconhecida "{key}" na linha {line}.',
    aboutBtn: 'Sobre',
    features: {
      hideAi: {
        label: 'Esconder AI / Brain²',
        description: 'Oculta botões e prompts do ClickUp Brain²',
      },
      cleanSidebar: {
        label: 'Limpar Sidebar',
        description: 'Oculta itens extras, upsells e badges laterais',
      },
      cleanTopbar: {
        label: 'Limpar Topbar',
        description: 'Oculta botões pouco usados do cabeçalho',
      },
      cleanTaskView: {
        label: 'Limpar Task View',
        description: 'Simplifica o modal/página de tarefa',
      },
      disableTaskEsc: {
        label: 'Bloquear Esc na Tarefa',
        description: 'Impede que a tecla Esc feche a tela de tarefa',
      },
      cleanViews: {
        label: 'Limpar List / Board',
        description: 'Limpa botões extras nas visualizações',
      },
      compactLayout: {
        label: 'Layout Compacto',
        description: 'Ajusta espaçamentos e oculta widgets flutuantes',
      },
    },
  },
  en: {
    htmlLang: 'en',
    masterTitle: 'Toggle cleanup',
    langTitle: 'Language',
    shortcutTitle: 'Quick shortcut',
    shortcutEditTitle: 'Change shortcut',
    shortcutPlaceholder: 'Press shortcut...',
    shortcutNone: 'No shortcut',
    shortcutInvalid: 'Use Ctrl/Alt + key (or F1-F12)',
    settingsBtn: 'Settings',
    backBtn: 'Back',
    settingsTitle: 'Settings',
    profilesSection: 'Profiles',
    defaultProfileName: 'Default',
    newProfileTitle: 'New profile',
    deleteProfileTitle: 'Delete profile',
    yamlEditorLabel: 'YAML',
    copyYaml: 'Copy',
    yamlCopied: 'YAML copied.',
    yamlErrorEmpty: 'YAML content is empty.',
    yamlErrorSyntax: 'YAML syntax error on line {line}.',
    yamlErrorValue: 'Invalid value for "{key}" on line {line}.',
    yamlErrorUnknownKey: 'Unknown key "{key}" on line {line}.',
    aboutBtn: 'About',
    features: {
      hideAi: {
        label: 'Hide AI / Brain²',
        description: 'Hides ClickUp Brain² buttons and prompts',
      },
      cleanSidebar: {
        label: 'Clean Sidebar',
        description: 'Hides extra items, upsells, and sidebar badges',
      },
      cleanTopbar: {
        label: 'Clean Topbar',
        description: 'Hides rarely used header buttons',
      },
      cleanTaskView: {
        label: 'Clean Task View',
        description: 'Simplifies the task modal and page',
      },
      disableTaskEsc: {
        label: 'Disable Esc on Task',
        description: 'Prevents the Esc key from closing the task view',
      },
      cleanViews: {
        label: 'Clean List / Board',
        description: 'Cleans up extra buttons in views',
      },
      compactLayout: {
        label: 'Compact Layout',
        description: 'Adjusts spacing and hides floating widgets',
      },
    },
  },
};

const COMMAND_NAME = 'toggle-unclutter';
const SPECIAL_KEY_MAP = {
  Comma: 'Comma',
  Period: 'Period',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  Space: 'Space',
  Insert: 'Insert',
  Delete: 'Delete',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
};

const mainView = document.getElementById('mainView');
const settingsView = document.getElementById('settingsView');
const openSettingsBtn = document.getElementById('openSettingsBtn');
const settingsBtnLabel = document.getElementById('settingsBtnLabel');
const backBtn = document.getElementById('backBtn');
const settingsTitle = document.getElementById('settingsTitle');

const masterToggle = document.getElementById('masterToggle');
const masterSwitchLabel = document.getElementById('masterSwitchLabel');
const langPicker = document.getElementById('langPicker');
const langCode = document.getElementById('langCode');
const langSelect = document.getElementById('langSelect');
const shortcutTitle = document.getElementById('shortcutTitle');
const shortcutKey = document.getElementById('shortcutKey');
const shortcutInput = document.getElementById('shortcutInput');
const editShortcutBtn = document.getElementById('editShortcutBtn');
const shortcutError = document.getElementById('shortcutError');
const shortcutToggle = document.getElementById('shortcutToggle');
const featuresList = document.getElementById('featuresList');

const profilesSectionTitle = document.getElementById('profilesSectionTitle');
const profileSelect = document.getElementById('profileSelect');
const newProfileBtn = document.getElementById('newProfileBtn');
const deleteProfileBtn = document.getElementById('deleteProfileBtn');
const yamlEditorLabel = document.getElementById('yamlEditorLabel');
const copyYamlBtn = document.getElementById('copyYamlBtn');
const copyYamlLabel = document.getElementById('copyYamlLabel');
const yamlEditor = document.getElementById('yamlEditor');
const yamlStatus = document.getElementById('yamlStatus');
const aboutSectionTitle = document.getElementById('aboutSectionTitle');
const aboutVersion = document.getElementById('aboutVersion');

const featureElements = new Map();
let currentLang = 'pt';
let currentShortcut = 'Alt+Shift+Z';
let currentSettings = { ...DEFAULT_SETTINGS };
let profiles = [];
let activeProfileId = '';

function createProfileId() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function getActiveProfile() {
  return profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
}

function showYamlStatus(message, type) {
  yamlStatus.textContent = message;
  yamlStatus.className = `yaml-status ${type}`;
}

function clearYamlStatus() {
  yamlStatus.textContent = '';
  yamlStatus.className = 'yaml-status hidden';
}

function formatParseError(result) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
  if (result.error === 'empty') return dict.yamlErrorEmpty;
  if (result.error === 'syntax') {
    return dict.yamlErrorSyntax.replace('{line}', String(result.line));
  }
  if (result.error === 'value') {
    return dict.yamlErrorValue
      .replace('{key}', result.key)
      .replace('{line}', String(result.line));
  }
  if (result.error === 'unknownKey') {
    return dict.yamlErrorUnknownKey
      .replace('{key}', result.key)
      .replace('{line}', String(result.line));
  }
  return dict.yamlErrorEmpty;
}

function buildFeatureList() {
  for (const feature of FEATURES) {
    const row = document.createElement('div');
    row.className = 'feature-row';

    const info = document.createElement('div');
    info.className = 'feature-info';

    const title = document.createElement('span');
    title.className = 'feature-title';
    title.textContent = feature.label;

    const desc = document.createElement('span');
    desc.className = 'feature-desc';
    desc.textContent = feature.description;

    info.append(title, desc);

    const label = document.createElement('label');
    label.className = 'switch';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.addEventListener('change', () => {
      updateSetting({ [feature.key]: input.checked });
    });

    const slider = document.createElement('span');
    slider.className = 'slider';

    label.append(input, slider);
    row.append(info, label);
    featuresList.append(row);

    featureElements.set(feature.key, { input, title, desc });
  }
}

function applyTranslations(lang) {
  const resolvedLang = TRANSLATIONS[lang] ? lang : 'pt';
  const dict = TRANSLATIONS[resolvedLang];
  currentLang = resolvedLang;

  document.documentElement.lang = dict.htmlLang;
  masterSwitchLabel.title = dict.masterTitle;
  langPicker.title = dict.langTitle;
  langCode.textContent = resolvedLang.toUpperCase();
  langSelect.setAttribute('aria-label', dict.langTitle);
  langSelect.value = resolvedLang;
  shortcutTitle.textContent = dict.shortcutTitle;
  editShortcutBtn.title = dict.shortcutEditTitle;
  editShortcutBtn.setAttribute('aria-label', dict.shortcutEditTitle);
  shortcutInput.placeholder = dict.shortcutPlaceholder;
  settingsBtnLabel.textContent = dict.settingsBtn;
  backBtn.title = dict.backBtn;
  backBtn.setAttribute('aria-label', dict.backBtn);
  settingsTitle.textContent = dict.settingsTitle;
  profilesSectionTitle.textContent = dict.profilesSection;
  newProfileBtn.title = dict.newProfileTitle;
  newProfileBtn.setAttribute('aria-label', dict.newProfileTitle);
  deleteProfileBtn.title = dict.deleteProfileTitle;
  deleteProfileBtn.setAttribute('aria-label', dict.deleteProfileTitle);
  yamlEditorLabel.textContent = dict.yamlEditorLabel;
  copyYamlLabel.textContent = dict.copyYaml;
  aboutSectionTitle.textContent = dict.aboutBtn;
  renderShortcutText();

  for (const feature of FEATURES) {
    const elements = featureElements.get(feature.key);
    const copy = dict.features[feature.key];
    if (elements && copy) {
      elements.title.textContent = copy.label;
      elements.desc.textContent = copy.description;
    }
  }
}

function renderShortcutText() {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
  shortcutKey.textContent = currentShortcut || dict.shortcutNone;
}

function renderProfiles() {
  profileSelect.textContent = '';
  for (const profile of profiles) {
    const option = document.createElement('option');
    option.value = profile.id;
    option.textContent = profile.name;
    profileSelect.append(option);
  }
  profileSelect.value = activeProfileId;
  deleteProfileBtn.disabled = profiles.length <= 1;

  const active = getActiveProfile();
  if (active && document.activeElement !== yamlEditor) {
    yamlEditor.value = serializeProfile(active);
  }
}

function renderSettings(settings) {
  currentSettings = extractSettings(settings);
  masterToggle.checked = Boolean(currentSettings.masterEnabled);
  shortcutToggle.checked = Boolean(currentSettings.shortcutEnabled);
  featuresList.classList.toggle('disabled', !currentSettings.masterEnabled);
  applyTranslations(currentSettings.language);

  for (const feature of FEATURES) {
    const elements = featureElements.get(feature.key);
    if (elements) {
      elements.input.checked = Boolean(currentSettings[feature.key]);
    }
  }
}

function syncStateFromStorage(stored) {
  const rootSettings = extractSettings(stored);
  const dict = TRANSLATIONS[rootSettings.language] || TRANSLATIONS.pt;
  let storedProfiles = Array.isArray(stored.profiles) ? stored.profiles : [];
  let nextActiveId = stored.activeProfileId;
  let needsSave = false;

  if (storedProfiles.length === 0) {
    nextActiveId = 'default';
    storedProfiles = [
      {
        id: nextActiveId,
        name: dict.defaultProfileName,
        settings: rootSettings,
      },
    ];
    needsSave = true;
  } else {
    storedProfiles = storedProfiles.map((p) => ({
      id: p.id || createProfileId(),
      name: p.name || dict.defaultProfileName,
      settings: extractSettings(p.settings),
    }));
    const active = storedProfiles.find((p) => p.id === nextActiveId);
    if (!active) {
      nextActiveId = storedProfiles[0].id;
      needsSave = true;
    } else if (
      JSON.stringify(active.settings) !== JSON.stringify(rootSettings)
    ) {
      active.settings = rootSettings;
      needsSave = true;
    }
  }

  profiles = storedProfiles;
  activeProfileId = nextActiveId;
  renderSettings(rootSettings);
  renderProfiles();

  if (needsSave) {
    chrome.storage.sync.set({ profiles, activeProfileId });
  }
}

function loadState() {
  chrome.storage.sync.get(
    { ...DEFAULT_SETTINGS, profiles: null, activeProfileId: null },
    syncStateFromStorage
  );
}

function updateSetting(patch) {
  const nextSettings = extractSettings({ ...currentSettings, ...patch });
  const active = getActiveProfile();
  if (active) {
    active.settings = nextSettings;
  }
  currentSettings = nextSettings;
  chrome.storage.sync.set({
    ...patch,
    profiles,
    activeProfileId,
  });
}

function openSettingsView() {
  clearYamlStatus();
  mainView.classList.add('hidden');
  settingsView.classList.remove('hidden');
  renderProfiles();
}

function closeSettingsView() {
  settingsView.classList.add('hidden');
  mainView.classList.remove('hidden');
}

function createNextProfileName() {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
  const existing = new Set(profiles.map((p) => p.name));
  let index = profiles.length + 1;
  while (existing.has(`${dict.defaultProfileName} ${index}`)) {
    index += 1;
  }
  return `${dict.defaultProfileName} ${index}`;
}

function handleYamlInput() {
  const parsed = parseProfileYaml(yamlEditor.value);
  if (!parsed.ok) {
    showYamlStatus(formatParseError(parsed), 'error');
    return;
  }

  clearYamlStatus();
  const active = getActiveProfile();
  if (active) {
    if (parsed.name) {
      active.name = parsed.name;
      const option = profileSelect.querySelector(
        `option[value="${CSS.escape(active.id)}"]`
      );
      if (option) {
        option.textContent = parsed.name;
      }
    }
    active.settings = parsed.settings;
  }
  currentSettings = parsed.settings;
  chrome.storage.sync.set({
    ...parsed.settings,
    profiles,
    activeProfileId,
  });
}

async function copyYaml() {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
  try {
    await navigator.clipboard.writeText(yamlEditor.value);
    showYamlStatus(dict.yamlCopied, 'success');
  } catch {
    yamlEditor.select();
    document.execCommand('copy');
    showYamlStatus(dict.yamlCopied, 'success');
  }
}

function mapEventKey(event) {
  const { code } = event;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^F([1-9]|1[0-2])$/.test(code)) return code;
  return SPECIAL_KEY_MAP[code] || null;
}

function formatShortcutFromEvent(event) {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return null;

  const key = mapEventKey(event);
  if (!key) return null;

  const isMac = navigator.platform.toUpperCase().includes('MAC');
  const modifiers = [];

  if (isMac) {
    if (event.metaKey) modifiers.push('Command');
    if (event.ctrlKey) modifiers.push('MacCtrl');
  } else if (event.ctrlKey) {
    modifiers.push('Ctrl');
  }
  if (event.altKey) modifiers.push('Alt');
  if (event.shiftKey) modifiers.push('Shift');

  const isFunctionKey = /^F([1-9]|1[0-2])$/.test(key);
  const hasPrimaryModifier = modifiers.some((m) => m !== 'Shift');
  if (!isFunctionKey && !hasPrimaryModifier) return null;
  if (modifiers.length > 2) return null;

  return [...modifiers, key].join('+');
}

function enterShortcutEdit() {
  shortcutError.classList.add('hidden');
  shortcutKey.classList.add('hidden');
  editShortcutBtn.classList.add('hidden');
  shortcutInput.value = '';
  shortcutInput.classList.remove('hidden');
  shortcutInput.focus();
}

function exitShortcutEdit() {
  shortcutInput.classList.add('hidden');
  shortcutKey.classList.remove('hidden');
  editShortcutBtn.classList.remove('hidden');
}

async function saveShortcut(shortcut) {
  const commandsApi = globalThis.browser?.commands || chrome.commands;
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
  try {
    await commandsApi.update({ name: COMMAND_NAME, shortcut });
    currentShortcut = shortcut;
    renderShortcutText();
    shortcutError.classList.add('hidden');
    exitShortcutEdit();
  } catch {
    shortcutError.textContent = dict.shortcutInvalid;
    shortcutError.classList.remove('hidden');
  }
}

async function loadShortcut() {
  const commandsApi = globalThis.browser?.commands || chrome.commands;
  if (!commandsApi?.getAll) return;

  try {
    const commands = await commandsApi.getAll();
    const target = commands.find((cmd) => cmd.name === COMMAND_NAME);
    if (target) {
      currentShortcut = target.shortcut || '';
      renderShortcutText();
    }
  } catch {
    renderShortcutText();
  }
}

masterToggle.addEventListener('change', () => {
  updateSetting({ masterEnabled: masterToggle.checked });
});

shortcutToggle.addEventListener('change', () => {
  updateSetting({ shortcutEnabled: shortcutToggle.checked });
});

langSelect.addEventListener('change', () => {
  updateSetting({ language: langSelect.value });
});

openSettingsBtn.addEventListener('click', openSettingsView);
backBtn.addEventListener('click', closeSettingsView);

profileSelect.addEventListener('change', () => {
  clearYamlStatus();
  const selected = profiles.find((p) => p.id === profileSelect.value);
  if (!selected) return;
  activeProfileId = selected.id;
  chrome.storage.sync.set({
    ...selected.settings,
    activeProfileId,
    profiles,
  });
});

newProfileBtn.addEventListener('click', () => {
  clearYamlStatus();
  const newProfile = {
    id: createProfileId(),
    name: createNextProfileName(),
    settings: { ...currentSettings },
  };
  profiles.push(newProfile);
  activeProfileId = newProfile.id;
  yamlEditor.value = serializeProfile(newProfile);
  chrome.storage.sync.set({ profiles, activeProfileId });
});

deleteProfileBtn.addEventListener('click', () => {
  if (profiles.length <= 1) return;
  clearYamlStatus();
  profiles = profiles.filter((p) => p.id !== activeProfileId);
  activeProfileId = profiles[0].id;
  yamlEditor.value = serializeProfile(profiles[0]);
  chrome.storage.sync.set({
    ...profiles[0].settings,
    profiles,
    activeProfileId,
  });
});

yamlEditor.addEventListener('input', handleYamlInput);
copyYamlBtn.addEventListener('click', copyYaml);

editShortcutBtn.addEventListener('click', enterShortcutEdit);

shortcutInput.addEventListener('keydown', (event) => {
  event.preventDefault();
  event.stopPropagation();

  if (event.key === 'Escape') {
    shortcutError.classList.add('hidden');
    exitShortcutEdit();
    return;
  }

  const shortcut = formatShortcutFromEvent(event);
  if (!shortcut) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.pt;
    if (!['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) {
      shortcutError.textContent = dict.shortcutInvalid;
      shortcutError.classList.remove('hidden');
    }
    return;
  }

  saveShortcut(shortcut);
});

shortcutInput.addEventListener('blur', () => {
  shortcutError.classList.add('hidden');
  exitShortcutEdit();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'sync') return;
  loadState();
});

function setThemeToken(name, value) {
  const rootStyle = document.documentElement.style;
  if (value) {
    rootStyle.setProperty(name, value);
  } else {
    rootStyle.removeProperty(name);
  }
}

function applyFirefoxTheme(theme) {
  const rootStyle = document.documentElement.style;
  const colorScheme = theme?.properties?.color_scheme;

  if (colorScheme === 'light' || colorScheme === 'dark') {
    rootStyle.colorScheme = colorScheme;
  } else {
    rootStyle.removeProperty('color-scheme');
  }

  const colors = theme?.colors;
  setThemeToken('--bg', colors?.popup);
  setThemeToken('--text', colors?.popup_text);
  setThemeToken('--border', colors?.popup_border);
  setThemeToken('--accent', colors?.popup_highlight);
  setThemeToken('--switch-knob-checked', colors?.popup_highlight_text);
}

async function initFirefoxTheme() {
  if (typeof browser === 'undefined' || !browser.theme) return;

  try {
    const theme = await browser.theme.getCurrent();
    applyFirefoxTheme(theme);
    browser.theme.onUpdated.addListener(({ theme: updatedTheme }) => {
      applyFirefoxTheme(updatedTheme);
    });
  } catch {
    applyFirefoxTheme(null);
  }
}

aboutVersion.textContent = `v${chrome.runtime.getManifest().version}`;
buildFeatureList();
initFirefoxTheme();
loadShortcut();
loadState();
