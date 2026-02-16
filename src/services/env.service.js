import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { config } from '../config/index.js';

const ENV_LINE_REGEX = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/;

function parseEnvLine(line) {
  const match = line.match(ENV_LINE_REGEX);
  if (!match) return null;
  const [, key, rawValue] = match;
  const value = unescapeValue(rawValue.trim());
  return { key, value, raw: line };
}

function unescapeValue(str) {
  if (!str) return '';
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    return str.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
  }
  return str.trim();
}

function escapeValue(value) {
  if (value.includes('\n') || value.includes(' ') || value.includes('#') || value.includes('=')) {
    return `"${value.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;
  }
  return value;
}

async function parseEnvFile(filePath) {
  const content = await readFile(filePath, 'utf-8');
  const lines = content.split(/\r?\n/);
  const entries = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parsed = parseEnvLine(line);
    if (parsed) {
      entries.push({ ...parsed, index: i });
    }
  }

  return { entries, lines, content };
}

async function ensureFileExists(filePath) {
  if (!existsSync(filePath)) {
    await writeFile(filePath, '', 'utf-8');
  }
}

export const envService = {
  async create(key, value, filename = config.defaultEnvFile) {
    const filePath = config.getEnvFilePath(filename);
    await ensureFileExists(filePath);
    const { entries, content } = await parseEnvFile(filePath);

    const exists = entries.find((e) => e.key === key);
    if (exists) {
      throw new Error(`Variável "${key}" já existe. Use PUT para alterar.`);
    }

    const newLine = `${key}=${escapeValue(value)}`;
    const append = content.endsWith('\n') || content === '' ? '' : '\n';
    await writeFile(filePath, content + append + newLine + '\n', 'utf-8');
    return { key, value };
  },

  async read(key = null, filename = config.defaultEnvFile) {
    const filePath = config.getEnvFilePath(filename);
    if (!existsSync(filePath)) {
      return key ? null : {};
    }

    const { entries } = await parseEnvFile(filePath);
    const map = Object.fromEntries(entries.map((e) => [e.key, e.value]));

    if (key) {
      return map[key] ?? null;
    }
    return map;
  },

  async update(key, value, filename = config.defaultEnvFile) {
    const filePath = config.getEnvFilePath(filename);
    await ensureFileExists(filePath);
    const { lines } = await parseEnvFile(filePath);

    let found = false;
    const newLines = lines.map((line) => {
      const parsed = parseEnvLine(line);
      if (parsed && parsed.key === key) {
        found = true;
        return `${key}=${escapeValue(value)}`;
      }
      return line;
    });

    if (!found) {
      throw new Error(`Variável "${key}" não encontrada. Use POST para criar.`);
    }

    await writeFile(filePath, newLines.join('\n') + (newLines.length ? '\n' : ''), 'utf-8');
    return { key, value };
  },

  async remove(key, filename = config.defaultEnvFile) {
    const filePath = config.getEnvFilePath(filename);
    if (!existsSync(filePath)) {
      throw new Error(`Arquivo "${filename}" não existe.`);
    }

    const { lines } = await parseEnvFile(filePath);
    let found = false;

    const newLines = lines.filter((line) => {
      const parsed = parseEnvLine(line);
      if (parsed && parsed.key === key) {
        found = true;
        return false;
      }
      return true;
    });

    if (!found) {
      throw new Error(`Variável "${key}" não encontrada.`);
    }

    await writeFile(filePath, newLines.join('\n') + (newLines.length ? '\n' : ''), 'utf-8');
    return { key, deleted: true };
  },
};
