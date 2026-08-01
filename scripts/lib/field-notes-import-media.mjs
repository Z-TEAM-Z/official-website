import { Buffer } from 'node:buffer';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  createStableSlug,
  extensionFromContentType,
  IMAGE_PATTERN,
  isRemoteUrl,
  quoteYaml,
  stripQueryAndHash,
  todayDate,
  toPosixPath,
} from './field-notes-import-helpers.mjs';

function buildOutputSource({
  title,
  pubDate,
  description,
  author,
  summary,
  sourceDocPath,
  imageState,
  options,
  rewrittenBody,
}) {
  const lines = [
    '---',
    `title: ${quoteYaml(title)}`,
    `pubDate: ${pubDate}`,
    `description: ${quoteYaml(description)}`,
    `author: ${quoteYaml(author)}`,
    'format: "tutorial"',
    'topic: "agent"',
    'level: "intermediate"',
    'project: "agent-framework"',
    'layout: "process-note"',
    'heroStyle: "title-only"',
    'toc: true',
    `summary: ${quoteYaml(summary)}`,
    'source:',
    '  provider: "yuque"',
    `  docPath: ${quoteYaml(sourceDocPath)}`,
    `  importedAt: ${todayDate()}`,
    'tags: ["yuque-import"]',
  ];

  if (options.promoteFirstImage && imageState.leadImageCandidate) {
    lines.push('image:');
    lines.push(`  url: ${quoteYaml(imageState.leadImageCandidate.url)}`);
    lines.push(`  alt: ${quoteYaml(imageState.leadImageCandidate.alt || title)}`);

    if (imageState.leadImageCandidate.caption) {
      lines.push(`  caption: ${quoteYaml(imageState.leadImageCandidate.caption)}`);
    }

    lines.push('  display: "wide"');
  }

  lines.push('---', '', rewrittenBody.trim(), '');
  return lines.join('\n');
}

async function rewriteMarkdownImages({ sourceText, inputFile, outputDir, assetsDir, slug, options, imageState }) {
  const matches = [...sourceText.matchAll(IMAGE_PATTERN)];

  if (matches.length === 0) {
    return sourceText;
  }

  const rewrittenImages = await Promise.all(
    matches.map((match, matchIndex) =>
      rewriteSingleImage({
        alt: match.groups?.alt?.trim() ?? '',
        assetsDir,
        imageState,
        index: matchIndex + 1,
        inputFile,
        options,
        outputDir,
        originalSrc: match.groups?.src?.trim() ?? '',
        slug,
        title: match.groups?.title?.trim() ?? '',
      }),
    ),
  );

  let lastIndex = 0;
  let rewrittenSource = '';

  for (const [matchIndex, match] of matches.entries()) {
    rewrittenSource += sourceText.slice(lastIndex, match.index);
    rewrittenSource += rewrittenImages[matchIndex];
    lastIndex = match.index + match[0].length;
  }

  rewrittenSource += sourceText.slice(lastIndex);
  return rewrittenSource;
}

async function rewriteSingleImage({
  alt,
  assetsDir,
  imageState,
  index,
  inputFile,
  options,
  outputDir,
  originalSrc,
  slug,
  title,
}) {
  const normalizedSrc = stripQueryAndHash(originalSrc);

  if (isRemoteUrl(normalizedSrc)) {
    if (!options.downloadRemoteAssets) {
      imageState.unresolvedImages.push({ alt, reason: 'remote-url-left-in-place', src: originalSrc });
      return `![${alt}](${originalSrc}${title ? ` "${title}"` : ''})`;
    }

    const downloaded = await downloadRemoteImage({
      alt,
      assetsDir,
      index,
      options,
      outputDir,
      slug,
      src: normalizedSrc,
      title,
    });

    registerLeadImageCandidate(imageState, downloaded);
    return `![${alt}](${downloaded.url}${title ? ` "${title}"` : ''})`;
  }

  const sourcePath = resolveLocalImagePath(inputFile, normalizedSrc);

  if (!existsSync(sourcePath)) {
    imageState.unresolvedImages.push({ alt, reason: 'missing-local-asset', src: originalSrc });
    return `![${alt}](${originalSrc}${title ? ` "${title}"` : ''})`;
  }

  const copied = await copyLocalImage({
    alt,
    assetsDir,
    index,
    options,
    outputDir,
    slug,
    sourcePath,
    title,
  });

  registerLeadImageCandidate(imageState, copied);
  return `![${alt}](${copied.url}${title ? ` "${title}"` : ''})`;
}

async function copyLocalImage({ sourcePath, assetsDir, slug, index, outputDir, alt, title, options }) {
  const extension = path.extname(sourcePath) || '.png';
  const baseName = createStableSlug(path.basename(sourcePath, extension), `image-${index}`);
  const fileName = `${baseName}${extension.toLowerCase()}`;
  const targetDir = path.join(assetsDir, slug);
  const targetFile = path.join(targetDir, fileName);

  if (!options.dryRun) {
    await mkdir(targetDir, { recursive: true });
    await copyFile(sourcePath, targetFile);
  }

  return {
    alt,
    caption: title || undefined,
    originalPath: sourcePath,
    storedPath: targetFile,
    url: toPosixPath(path.relative(outputDir, targetFile)),
  };
}

async function downloadRemoteImage({ src, assetsDir, slug, index, outputDir, alt, title, options }) {
  const response = await fetch(src);

  if (!response.ok) {
    throw new Error(`Failed to download remote image: ${src}`);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const extension = extensionFromContentType(contentType) || path.extname(new URL(src).pathname) || '.png';
  const fileName = `remote-image-${index}${extension.toLowerCase()}`;
  const targetDir = path.join(assetsDir, slug);
  const targetFile = path.join(targetDir, fileName);

  if (!options.dryRun) {
    await mkdir(targetDir, { recursive: true });
    await writeFile(targetFile, Buffer.from(await response.arrayBuffer()));
  }

  return {
    alt,
    caption: title || undefined,
    originalPath: src,
    storedPath: targetFile,
    url: toPosixPath(path.relative(outputDir, targetFile)),
  };
}

function registerLeadImageCandidate(imageState, image) {
  imageState.copiedImages.push({
    originalPath: image.originalPath,
    storedPath: image.storedPath,
    url: image.url,
  });

  if (!imageState.leadImageCandidate) {
    imageState.leadImageCandidate = {
      alt: image.alt,
      caption: image.caption,
      url: image.url,
    };
  }
}

function resolveLocalImagePath(inputFile, source) {
  const sourceDirectory = path.dirname(inputFile);
  const candidates = new Set([source]);

  try {
    candidates.add(decodeURIComponent(source));
  } catch {
    // Keep the original path when the Markdown source is not URI-encoded.
  }

  for (const candidate of candidates) {
    const resolvedPath = path.resolve(sourceDirectory, candidate);

    if (existsSync(resolvedPath)) {
      return resolvedPath;
    }
  }

  return path.resolve(sourceDirectory, source);
}

export { buildOutputSource, rewriteMarkdownImages };
