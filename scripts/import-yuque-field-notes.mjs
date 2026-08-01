import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {
  collectMarkdownFiles,
  createStableSlug,
  extractDescription,
  extractTitle,
  normalizeDate,
  parseArgs,
  printHelp,
  removeFirstHeading,
  splitFrontmatter,
  todayDate,
  toPosixPath,
} from './lib/field-notes-import-helpers.mjs';
import { buildOutputSource, rewriteMarkdownImages } from './lib/field-notes-import-media.mjs';

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    process.stdout.write(printHelp());
    return;
  }

  if (!options.from) {
    throw new Error('Missing required flag: --from <directory>');
  }

  const sourceDir = path.resolve(options.from);
  const outputDir = path.resolve(options.out);
  const assetsDir = path.resolve(options.assets);
  const manifestPath = path.resolve(options.manifest);
  const files = await collectMarkdownFiles(sourceDir);

  if (files.length === 0) {
    throw new Error(`No Markdown files found in ${sourceDir}`);
  }

  if (!options.dryRun) {
    await mkdir(outputDir, { recursive: true });
    await mkdir(assetsDir, { recursive: true });
    await mkdir(path.dirname(manifestPath), { recursive: true });
  }

  const importedFiles = await Promise.all(
    files.map((inputFile) =>
      importMarkdownFile({
        assetsDir,
        inputFile,
        options,
        outputDir,
        sourceDir,
      }),
    ),
  );

  const manifest = {
    assetsDir,
    files: importedFiles,
    generatedAt: new Date().toISOString(),
    outputDir,
    sourceDir,
  };

  if (!options.dryRun) {
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }

  process.stdout.write(
    `${options.dryRun ? 'Dry run complete' : 'Import complete'}: ${manifest.files.length} file(s)\n`,
  );
  process.stdout.write(`Manifest: ${manifestPath}\n`);
}

async function importMarkdownFile({ inputFile, outputDir, assetsDir, sourceDir, options }) {
  const originalSource = (await readFile(inputFile, 'utf8')).replace(/^\uFEFF/u, '');
  const { body, frontmatter } = splitFrontmatter(originalSource);
  const inputBaseName = path.basename(inputFile, path.extname(inputFile));
  const title = frontmatter.title || extractTitle(body) || inputBaseName;
  const slug = createStableSlug(frontmatter.slug || inputBaseName);
  const pubDate = normalizeDate(frontmatter.pubDate) || todayDate();
  const cleanedBody = removeFirstHeading(body);
  const imageState = {
    copiedImages: [],
    leadImageCandidate: null,
    unresolvedImages: [],
  };
  const rewrittenBody = await rewriteMarkdownImages({
    assetsDir,
    imageState,
    inputFile,
    options,
    outputDir,
    slug,
    sourceText: cleanedBody,
  });
  const description = frontmatter.description || extractDescription(rewrittenBody, title);
  const summary = frontmatter.summary || description;
  const outputFile = path.join(outputDir, `${slug}.md`);
  const sourceDocPath = toPosixPath(path.relative(sourceDir, inputFile));
  const nextActions = buildNextActions(imageState, frontmatter);
  const outputSource = buildOutputSource({
    author: frontmatter.author || options.author,
    description,
    imageState,
    options,
    pubDate,
    rewrittenBody,
    sourceDocPath,
    summary,
    title,
  });

  if (!options.dryRun) {
    if (!options.force && existsSync(outputFile)) {
      throw new Error(`Refusing to overwrite existing file: ${outputFile}. Re-run with --force if needed.`);
    }

    await writeFile(outputFile, outputSource, 'utf8');
  }

  return {
    copiedImages: imageState.copiedImages,
    inputFile,
    leadImageCandidate: imageState.leadImageCandidate,
    nextActions,
    outputFile,
    slug,
    title,
    unresolvedImages: imageState.unresolvedImages,
  };
}

function buildNextActions(imageState, frontmatter) {
  const nextActions = [
    'Review format, topic, level, and project defaults.',
    'Add learningPath, prerequisites, outcomes, and resultPreview when this is a process-note.',
    'Tighten summary and description for public reading.',
    'Confirm the right layout and heroStyle preset.',
  ];

  if (!frontmatter.author) {
    nextActions.push('Confirm the public author name.');
  }

  if (imageState.leadImageCandidate) {
    nextActions.push('Decide whether the first image should stay inline or become the lead asset.');
  }

  if (imageState.unresolvedImages.length > 0) {
    nextActions.push('Resolve remote or missing image references listed in the manifest.');
  }

  return nextActions;
}

await main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
