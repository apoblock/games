#!/usr/bin/env node
/**
 * Cloudflare Pages / local build for the Pobłocki Family Games hub.
 *
 * - Cleans and recreates dist/
 * - Copies the hub landing page + static assets
 * - Shallow-clones & builds Czołgi into dist/czolgi/
 * - Shallow-clones & copies KRET into dist/kret/
 *
 * To add another game later, append an entry to GAMES below and add a card
 * in site/games.js (see README.md).
 */

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "dist");
const SITE = join(ROOT, "site");
const TMP_ROOT = join(ROOT, ".tmp");

/** @typedef {{ id: string, kind: 'vite' | 'static', repo: string, base?: string, outDir?: string, exclude?: string[] }} GameBuild */

/** Games assembled into dist/<id>/ during `npm run build`. */
const GAMES = /** @type {GameBuild[]} */ ([
  {
    id: "czolgi",
    kind: "vite",
    repo: "https://github.com/apoblock/czolgi-ai-2026.git",
    base: "/czolgi/",
    outDir: "dist",
  },
  {
    id: "kret",
    kind: "static",
    repo: "https://github.com/apoblock/kret-ai-2026.git",
    exclude: [".git", "README.md", ".gitignore"],
  },
]);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    encoding: "utf8",
    ...options,
  });
  if (result.status !== 0) {
    throw new Error(
      `Command failed (${result.status}): ${command} ${args.join(" ")}`,
    );
  }
}

function cleanDir(path) {
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
}

function copyHub() {
  if (!existsSync(join(SITE, "index.html"))) {
    throw new Error(`Hub landing page missing: ${join(SITE, "index.html")}`);
  }
  cpSync(SITE, DIST, { recursive: true });
  console.log("✓ Copied hub site → dist/");
}

function cloneRepo(repo, dest) {
  run("git", ["clone", "--depth", "1", repo, dest]);
}

function buildViteGame(game, workDir) {
  console.log(`→ Installing dependencies for ${game.id}…`);
  run("npm", ["ci"], { cwd: workDir });

  const base = game.base ?? `/${game.id}/`;
  console.log(`→ Building ${game.id} with Vite base ${base}…`);
  // Prefer the project's TypeScript check, then Vite with the hub base path.
  run("npx", ["tsc"], { cwd: workDir });
  run("npx", ["vite", "build", `--base=${base}`], { cwd: workDir });

  const outDir = join(workDir, game.outDir ?? "dist");
  if (!existsSync(join(outDir, "index.html"))) {
    throw new Error(`Vite build for ${game.id} did not produce index.html`);
  }

  const target = join(DIST, game.id);
  mkdirSync(target, { recursive: true });
  cpSync(outDir, target, { recursive: true });
  console.log(`✓ ${game.id} → dist/${game.id}/`);
}

function copyStaticGame(game, workDir) {
  const exclude = new Set(game.exclude ?? [".git", "README.md"]);
  const target = join(DIST, game.id);
  mkdirSync(target, { recursive: true });

  for (const entry of readdirSync(workDir)) {
    if (exclude.has(entry)) continue;
    cpSync(join(workDir, entry), join(target, entry), { recursive: true });
  }

  if (!existsSync(join(target, "index.html"))) {
    throw new Error(`Static game ${game.id} is missing index.html`);
  }
  console.log(`✓ ${game.id} → dist/${game.id}/`);
}

function buildGame(game) {
  mkdirSync(TMP_ROOT, { recursive: true });
  const workDir = mkdtempSync(join(TMP_ROOT, `${game.id}-`));

  try {
    console.log(`\n→ Cloning ${game.repo}`);
    cloneRepo(game.repo, workDir);

    if (game.kind === "vite") {
      buildViteGame(game, workDir);
    } else if (game.kind === "static") {
      copyStaticGame(game, workDir);
    } else {
      throw new Error(`Unknown game kind for ${game.id}: ${game.kind}`);
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

function assertDist() {
  const required = [
    "index.html",
    "czolgi/index.html",
    "kret/index.html",
  ];
  for (const rel of required) {
    const full = join(DIST, rel);
    if (!existsSync(full) || !statSync(full).isFile()) {
      throw new Error(`Build verification failed: missing ${rel}`);
    }
  }
  console.log("\n✓ Verified dist/index.html, dist/czolgi/index.html, dist/kret/index.html");
}

function main() {
  console.log("Building Pobłocki Family Games hub…");
  cleanDir(DIST);
  cleanDir(TMP_ROOT);

  try {
    copyHub();
    for (const game of GAMES) {
      buildGame(game);
    }
    assertDist();
    console.log("\nBuild complete → dist/");
  } finally {
    rmSync(TMP_ROOT, { recursive: true, force: true });
  }
}

main();
