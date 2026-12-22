(() => {
  const { FEATURES, DEFAULT_SETTINGS } = globalThis.CU_UNCLUTTER_CONFIG;
  const FEATURE_KEYS = new Set(FEATURES.map((f) => f.key));
  const TOP_LEVEL_BOOL_KEYS = new Set(['masterEnabled', 'shortcutEnabled']);
  const VALID_LANGUAGES = new Set(['pt', 'en']);

  function extractSettings(source) {
    const result = {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (key === 'language') {
        result[key] = VALID_LANGUAGES.has(source?.[key])
          ? source[key]
          : DEFAULT_SETTINGS.language;
      } else {
        result[key] =
          typeof source?.[key] === 'boolean'
            ? source[key]
            : Boolean(DEFAULT_SETTINGS[key]);
      }
    }
    return result;
  }

  function formatYamlString(value) {
    const str = String(value ?? '').trim();
    if (!str) return '""';
    if (/[:#\[\]{}&*!|>'"%@`]/.test(str) || /^\s|\s$/.test(str)) {
      return `"${str.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    }
    return str;
  }

  function serializeProfile(profile) {
    const settings = extractSettings(profile?.settings);
    const lines = [];
    if (profile?.name) {
      lines.push(`name: ${formatYamlString(profile.name)}`);
    }
    lines.push(`masterEnabled: ${settings.masterEnabled}`);
    lines.push(`shortcutEnabled: ${settings.shortcutEnabled}`);
    lines.push(`language: ${settings.language}`);
    lines.push('features:');
    for (const feature of FEATURES) {
      lines.push(`  ${feature.key}: ${settings[feature.key]}`);
    }
    return `${lines.join('\n')}\n`;
  }

  function stripQuotes(raw) {
    const trimmed = raw.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed
        .slice(1, -1)
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }
    return trimmed;
  }

  function parseBoolean(raw) {
    const normalized = raw.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
    return null;
  }

  function stripInlineComment(line) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === "'" && !inDouble) {
        inSingle = !inSingle;
      } else if (ch === '"' && !inSingle && line[i - 1] !== '\\') {
        inDouble = !inDouble;
      } else if (ch === '#' && !inSingle && !inDouble) {
        if (i === 0 || /\s/.test(line[i - 1])) {
          return line.slice(0, i);
        }
      }
    }
    return line;
  }

  function parseProfileYaml(text) {
    if (typeof text !== 'string' || !text.trim()) {
      return { ok: false, error: 'empty' };
    }

    const lines = text.replace(/\r\n?/g, '\n').split('\n');
    const parsedSettings = { ...DEFAULT_SETTINGS };
    let parsedName = '';
    let inFeatures = false;
    let hasAnyKnownKey = false;

    for (let i = 0; i < lines.length; i += 1) {
      const rawLine = stripInlineComment(lines[i]);
      if (!rawLine.trim()) continue;

      const indent = rawLine.length - rawLine.trimStart().length;
      const trimmed = rawLine.trim();

      if (indent === 0) {
        inFeatures = false;
      }

      const colonIdx = trimmed.indexOf(':');
      if (colonIdx <= 0) {
        return { ok: false, error: 'syntax', line: i + 1 };
      }

      const key = trimmed.slice(0, colonIdx).trim();
      const valueRaw = trimmed.slice(colonIdx + 1).trim();

      if (key === 'features' && indent === 0) {
        if (valueRaw !== '') {
          return { ok: false, error: 'syntax', line: i + 1 };
        }
        inFeatures = true;
        hasAnyKnownKey = true;
        continue;
      }

      if (inFeatures && indent === 0) {
        inFeatures = false;
      }

      if (key === 'name' && !inFeatures) {
        parsedName = stripQuotes(valueRaw);
        hasAnyKnownKey = true;
        continue;
      }

      if (key === 'language' && !inFeatures) {
        const lang = stripQuotes(valueRaw).toLowerCase();
        if (!VALID_LANGUAGES.has(lang)) {
          return { ok: false, error: 'value', key, line: i + 1 };
        }
        parsedSettings.language = lang;
        hasAnyKnownKey = true;
        continue;
      }

      if (TOP_LEVEL_BOOL_KEYS.has(key) && !inFeatures) {
        const boolVal = parseBoolean(valueRaw);
        if (boolVal === null) {
          return { ok: false, error: 'value', key, line: i + 1 };
        }
        parsedSettings[key] = boolVal;
        hasAnyKnownKey = true;
        continue;
      }

      if (FEATURE_KEYS.has(key)) {
        const boolVal = parseBoolean(valueRaw);
        if (boolVal === null) {
          return { ok: false, error: 'value', key, line: i + 1 };
        }
        parsedSettings[key] = boolVal;
        hasAnyKnownKey = true;
        continue;
      }

      return { ok: false, error: 'unknownKey', key, line: i + 1 };
    }

    if (!hasAnyKnownKey) {
      return { ok: false, error: 'empty' };
    }

    return {
      ok: true,
      name: parsedName,
      settings: extractSettings(parsedSettings),
    };
  }

  globalThis.CU_UNCLUTTER_YAML = {
    extractSettings,
    serializeProfile,
    parseProfileYaml,
  };
})();
