// Generates every editor and terminal theme from the Lumen tokens. Node 22.13 or newer, no packages.
//
//   node scripts/build.mjs                         write dist/, colors/ and lua/ (the 4 presets)
//   node scripts/build.mjs --check                 exit 1 if a committed file differs or is missing
//   node scripts/build.mjs --tokens FILE --out DIR your own token file (lumen.tokens.json) into DIR
//   node scripts/build.mjs --report                print the contrast report of every variant
//
// Every target (generator/targets/*.mjs) reads only the palette from generator/palette.mjs.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { core, loadTokens, MODES, PRESETS, readPreset, ROOT } from '../generator/core.mjs';
import { buildPalette, paletteChecks } from '../generator/palette.mjs';
import * as jetbrains from '../generator/targets/jetbrains.mjs';
import * as neovim from '../generator/targets/neovim.mjs';
import * as obsidian from '../generator/targets/obsidian.mjs';
import * as sublime from '../generator/targets/sublime.mjs';
import * as terminals from '../generator/targets/terminals.mjs';
import * as vscode from '../generator/targets/vscode.mjs';
import * as zed from '../generator/targets/zed.mjs';

export const TARGETS = { vscode, jetbrains, terminals, neovim, zed, sublime, obsidian };
/** Folders (and files) the generator owns: --check also reports files in them it did not make. */
export const MANAGED = ['dist', 'colors', 'lua'];

const titleCase = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';

/** One variant: preset x mode, with its palette. */
export function variant(tokens, preset, mode) {
    const label = titleCase(tokens.meta.name);
    return {
        preset,
        mode,
        id: `lumen-${preset}-${mode}`,
        name: `Lumen ${label} ${mode === 'dark' ? 'Dark' : 'Light'}`,
        tokens,
        palette: buildPalette(tokens.color[mode], mode),
    };
}

export function presetVariants() {
    const out = [];
    for (const p of PRESETS) {
        const { tokens, errors } = loadTokens(readPreset(p));
        if (errors.length) throw new Error(`preset ${p}: ${errors.join(', ')}`);
        for (const m of MODES) out.push(variant(tokens, p, m));
    }
    return out;
}

export const version = () => readFileSync(join(ROOT, 'version.txt'), 'utf8').trim();

const PACKAGE_README = `# Lumen Themes

Lumen light and dark colour themes, generated from the Lumen design tokens:

- **Lumen Luminare** Dark and Light: Night and Mist surfaces with the Lumen cyan and Royal blue.
- **Lumen Graphite** Dark and Light: neutral greys with a calm blue.
- **Lumen Aurora** Dark and Light: deep violet with a mint accent.
- **Lumen High Contrast** Dark and Light: black or white with strong accents.

Every syntax colour has at least 4.5:1 contrast against the editor background and the current
line (comments at least 3:1). The integrated terminal uses the same 16 ANSI colours as the Lumen
terminal themes.

Choose a theme with **Preferences: Color Theme** and pick one of the "Lumen" entries.

Themes for JetBrains IDEs, Neovim, Zed, Sublime Text, Obsidian and six terminals, and how to make
your own palette from a token file:
[luminare-dev/lumen-editor-themes](https://github.com/luminare-dev/lumen-editor-themes).

MIT licence. A Luminare Development open-source project.
`;

export function generate(variants, { includeNeovim = true } = {}) {
    const ctx = {
        version: version(),
        json: (obj) => `${JSON.stringify(obj, null, 2)}\n`,
        text: (s) => s,
        raw: (rel) => readFileSync(join(ROOT, rel)),
        packageReadme: () => PACKAGE_README,
    };
    const files = {};
    for (const [name, target] of Object.entries(TARGETS)) {
        if (name === 'neovim' && !includeNeovim) continue;
        Object.assign(files, target.build(variants, ctx));
    }
    for (const v of variants) {
        files[`dist/palette/${v.id}.json`] = ctx.json({
            name: v.name,
            mode: v.mode,
            ...v.palette,
            contrast: paletteChecks(v.palette).map(({ label, ratio, min }) => ({ label, ratio: Number(ratio.toFixed(2)), min })),
        });
    }
    return files;
}

function walk(dir) {
    if (!existsSync(dir)) return [];
    if (statSync(dir).isFile()) return [dir];
    return readdirSync(dir).flatMap((n) => walk(join(dir, n)));
}

const IGNORED = [/^dist\/jetbrains\/build\//, /^dist\/jetbrains\/\.gradle\//, /\.vsix$/];

function check(files) {
    const problems = [];
    for (const [rel, data] of Object.entries(files)) {
        const path = join(ROOT, rel);
        if (!existsSync(path)) problems.push(`missing: ${rel}`);
        else if (!readFileSync(path).equals(Buffer.from(data))) problems.push(`out of date: ${rel}`);
    }
    for (const dir of MANAGED) {
        for (const path of walk(join(ROOT, dir))) {
            const rel = relative(ROOT, path).split('\\').join('/');
            if (!(rel in files) && !IGNORED.some((rx) => rx.test(rel))) problems.push(`not generated: ${rel}`);
        }
    }
    return problems;
}

function write(base, files) {
    for (const [rel, data] of Object.entries(files)) {
        const path = join(base, rel);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, data);
    }
}

function main() {
    const { values } = parseArgs({
        options: {
            check: { type: 'boolean' },
            report: { type: 'boolean' },
            tokens: { type: 'string' },
            out: { type: 'string' },
        },
    });
    if (values.tokens) {
        if (!values.out) throw new Error('--tokens needs --out DIR');
        const { tokens, errors } = loadTokens(JSON.parse(readFileSync(values.tokens, 'utf8')));
        for (const e of errors) console.error(`warning: ${e} is invalid; the Luminare value is used`);
        const id = slug(tokens.meta.name);
        const files = generate(MODES.map((m) => variant(tokens, id, m)));
        write(values.out, files);
        console.log(`${Object.keys(files).length} files for "${tokens.meta.name}" in ${values.out}`);
        return 0;
    }
    const variants = presetVariants();
    if (values.report) {
        for (const v of variants) {
            const checks = paletteChecks(v.palette);
            const worst = checks.reduce((a, b) => (b.ratio / b.min < a.ratio / a.min ? b : a));
            console.log(`${v.id}: ${checks.filter((c) => c.ok).length}/${checks.length} ok, closest: ${worst.label} ${worst.ratio.toFixed(2)} (min ${worst.min})`);
        }
        return 0;
    }
    const files = generate(variants);
    if (values.check) {
        const problems = check(files);
        for (const p of problems) console.error(`error: ${p}`);
        if (problems.length) {
            console.error('Run node scripts/build.mjs and commit the result.');
            return 1;
        }
        console.log(`${Object.keys(files).length} generated files are up to date (core schema v${core.SCHEMA_VERSION})`);
        return 0;
    }
    for (const dir of MANAGED) {
        for (const path of walk(join(ROOT, dir))) {
            const rel = relative(ROOT, path).split('\\').join('/');
            if (!(rel in files) && !IGNORED.some((rx) => rx.test(rel))) rmSync(path);
        }
    }
    write(ROOT, files);
    console.log(`wrote ${Object.keys(files).length} files`);
    return 0;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
    process.exitCode = main();
}
