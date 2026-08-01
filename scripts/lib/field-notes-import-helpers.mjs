import { createHash } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

const MARKDOWN_EXTENSIONS = new Set(['.md', '.mdx']);
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/u;
const HEADING_PATTERN = /^#\s+(.+)$/mu;
const IMAGE_PATTERN = /!\[(?<alt>[^\]]*)\]\((?<src>[^)\s]+)(?:\s+"(?<title>[^"]*)")?\)/gu;

const defaultOptions = {
  assets: 'src/assets/field-notes',
  author: 'ZTEAM',
  downloadRemoteAssets: false,
  dryRun: false,
  force: false,
  from: '',
  manifest: 'src/data/field-notes-import-manifest.json',
  out: 'src/field-notes',
  promoteFirstImage: false,
};

async function collectMarkdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const localFiles = entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith('_'))
    .filter((entry) => MARKDOWN_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => path.join(directory, entry.name));
  const nestedFiles = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
      .map((entry) => collectMarkdownFiles(path.join(directory, entry.name))),
  );

  return [...localFiles, ...nestedFiles.flat()];
}

function createStableSlug(value, fallbackLabel = 'field-note') {
  const asciiSlug = slugify(value);

  if (asciiSlug) {
    return asciiSlug;
  }

  const digest = createHash('sha1').update(value).digest('hex').slice(0, 10);
  return `${fallbackLabel}-${digest}`;
}

function extractDescription(source, fallback) {
  const stripped = source
    .replace(IMAGE_PATTERN, ' ')
    .replace(/`{3}[\s\S]*?`{3}/gu, ' ')
    .replace(/^#{1,6}\s+/gmu, '')
    .replace(/^\s*[-*+]\s+/gmu, '')
    .replace(/\[(.*?)\]\((.*?)\)/gu, '$1')
    .replace(/\s+/gu, ' ')
    .trim();

  if (!stripped) {
    return fallback;
  }

  return truncateText(stripped, 180);
}

function extractTitle(source) {
  return source.match(HEADING_PATTERN)?.[1]?.trim() ?? '';
}

function extensionFromContentType(contentType) {
  if (contentType.includes('image/jpeg')) {
    return '.jpg';
  }

  if (contentType.includes('image/png')) {
    return '.png';
  }

  if (contentType.includes('image/webp')) {
    return '.webp';
  }

  if (contentType.includes('image/gif')) {
    return '.gif';
  }

  if (contentType.includes('image/svg+xml')) {
    return '.svg';
  }

  return '';
}

function isRemoteUrl(value) {
  return /^https?:\/\//u.test(value);
}

function normalizeDate(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toISOString().slice(0, 10);
}

function parseArgs(argv) {
  const options = { ...defaultOptions, help: false };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    switch (token) {
      case '--':
        break;

      case '--from':
      case '--out':
      case '--assets':
      case '--manifest':
      case '--author': {
        const nextValue = argv[index + 1];

        if (!nextValue) {
          throw new Error(`Missing value after ${token}`);
        }

        options[token.slice(2)] = nextValue;
        index += 1;
        break;
      }

      case '--download-remote-assets':
        options.downloadRemoteAssets = true;
        break;

      case '--promote-first-image':
        options.promoteFirstImage = true;
        break;

      case '--force':
        options.force = true;
        break;

      case '--dry-run':
        options.dryRun = true;
        break;

      case '--help':
      case '-h':
        options.help = true;
        break;

      default:
        throw new Error(`Unknown flag: ${token}`);
    }
  }

  return options;
}

function printHelp() {
  return [
    'Import Yuque-exported Markdown into Field Notes.',
    '',
    'Usage:',
    '  pnpm run field-notes:import -- --from ./tmp/yuque-export',
    '',
    'Flags:',
    '  --from <dir>                Required source directory',
    '  --out <dir>                Output directory for generated MDX files',
    '  --assets <dir>             Output directory for copied assets',
    '  --manifest <file>          Output review manifest JSON path',
    '  --author <name>            Default public author name',
    '  --download-remote-assets   Download remote image URLs into local assets',
    '  --promote-first-image      Promote the first detected image into frontmatter image',
    '  --force                    Overwrite existing output files',
    '  --dry-run                  Parse without writing files',
    '  --help                     Show this message',
    '',
  ].join('\n');
}

function quoteYaml(value) {
  return JSON.stringify(value);
}

function removeFirstHeading(source) {
  return source.replace(/^\s*#\s+.+\r?\n+/u, '');
}

function splitFrontmatter(source) {
  const match = source.match(FRONTMATTER_PATTERN);

  if (!match) {
    return {
      body: source,
      frontmatter: {},
    };
  }

  return {
    body: source.slice(match[0].length),
    frontmatter: parseSimpleFrontmatter(match[1]),
  };
}

function stripQueryAndHash(value) {
  return value.split('#')[0]?.split('?')[0] ?? value;
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function toPosixPath(value) {
  return value.split(path.sep).join('/');
}

function parseSimpleFrontmatter(frontmatterBlock) {
  const frontmatter = {};

  for (const line of frontmatterBlock.split(/\r?\n/u)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/u);

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    frontmatter[key] = stripWrappingQuotes(rawValue.trim());
  }

  return frontmatter;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/gu, '')
    .trim()
    .replace(/[-\s]+/gu, '-');
}

function stripWrappingQuotes(value) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }

  return value;
}

function truncateText(value, maxLength) {
  if (value.length <= maxLength) {
    return value;
  }

  const truncated = value.slice(0, maxLength).trimEnd();
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastSpace < maxLength * 0.6) {
    return `${truncated}...`;
  }

  return `${truncated.slice(0, lastSpace)}...`;
}

export {
  collectMarkdownFiles,
  createStableSlug,
  defaultOptions,
  extractDescription,
  extractTitle,
  extensionFromContentType,
  IMAGE_PATTERN,
  isRemoteUrl,
  normalizeDate,
  parseArgs,
  printHelp,
  quoteYaml,
  removeFirstHeading,
  splitFrontmatter,
  stripQueryAndHash,
  todayDate,
  toPosixPath,
};
