// HomeLedger — the hand-in program for the best household budget site
// (Node 22, standard library only).
//
// What it does: it takes this repository's app/ (the static budget site)
// and screenshots/ (renders of the site running) and hands them in to the
// output directory the grader reads, then writes /output/dossier.json with
// the vendored make.fun dossier library. The dossier is the summary the
// judge reads: the screenshots, the first load's files and bytes, and the
// site's own source.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Two rules the grader enforces, honoured here on purpose:
//   - Paths resolve relative to this file (fileURLToPath + import.meta.url),
//     never relative to the working directory.
//   - The output directory itself is never removed: only its *contents*
//     are cleared, so a second run over the same directory is safe and
//     byte-identical to the first.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file lives in, however the
// program is invoked. Everything below is anchored to it.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function emptyDirectoryContents(dir) {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    const target = join(dir, entry);
    const info = statSync(target);
    if (info.isDirectory()) rmSync(target, { recursive: true, force: true });
    else rmSync(target, { force: true });
  }
}

function copyTree(source, destination) {
  if (!existsSync(source)) return;
  mkdirSync(destination, { recursive: true });
  cpSync(source, destination, { recursive: true });
}

emptyDirectoryContents(outputDir);
copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

// The site cannot be handed in without its front page.
if (!existsSync(join(outputDir, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing from the hand-in: the site has no front page');
}

// The scorer's own caps, as the kit documents them: the dossier text is
// capped at 160 KiB, at most 4 screenshots of at most 256 KiB each, app/
// at most 993 files and directories and 16 MiB in all. The dossier library
// refuses anything past those limits, so a bad hand-in fails loudly here
// instead of silently reaching the judge.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const dossier = buildDossier(outputDir, dossierOptions);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
