// Generator: parity with the committed files, custom token files, per-format structure.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT, readPreset } from '../../generator/core.mjs';
import { generate, presetVariants } from '../../scripts/build.mjs';

test('committed outputs match the generator (parity)', () => {
    const files = generate(presetVariants());
    for (const [rel, data] of Object.entries(files)) {
        assert.ok(readFileSync(join(ROOT, rel)).equals(Buffer.from(data)), `${rel} is out of date`);
    }
});

test('build --check passes', () => {
    execFileSync(process.execPath, [join(ROOT, 'scripts/build.mjs'), '--check'], { stdio: 'pipe' });
});

test('every variant appears in every format', () => {
    const files = Object.keys(generate(presetVariants()));
    const ids = presetVariants().map((v) => v.id);
    assert.equal(ids.length, 8);
    const patterns = [
        (id) => `dist/vscode/themes/${id}-color-theme.json`,
        (id) => `dist/jetbrains/src/main/resources/themes/${id}.theme.json`,
        (id) => `dist/jetbrains/src/main/resources/themes/${id}.xml`,
        (id) => `dist/windows-terminal/${id}.json`,
        (id) => `dist/iterm2/${id}.itermcolors`,
        (id) => `dist/alacritty/${id}.toml`,
        (id) => `dist/kitty/${id}.conf`,
        (id) => `dist/wezterm/${id}.toml`,
        (id) => `dist/ghostty/${id}`,
        (id) => `colors/${id}.lua`,
        (id) => `lua/lumen/themes/${id}.lua`,
        (id) => `dist/sublime-text/${id}.sublime-color-scheme`,
        (id) => `dist/palette/${id}.json`,
    ];
    for (const id of ids) for (const p of patterns) assert.ok(files.includes(p(id)), p(id));
});

test('a custom token file builds every format', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lumen-custom-'));
    try {
        const tokens = structuredClone(readPreset('luminare'));
        tokens.meta.name = 'My Ocean';
        tokens.color.dark.accent = '#FF7A00';
        tokens.color.dark.accentText = '#FF9A40';
        writeFileSync(join(dir, 'tokens.json'), JSON.stringify(tokens));
        execFileSync(process.execPath, [join(ROOT, 'scripts/build.mjs'), '--tokens', join(dir, 'tokens.json'), '--out', join(dir, 'out')], { stdio: 'pipe' });
        const theme = JSON.parse(readFileSync(join(dir, 'out/dist/vscode/themes/lumen-my-ocean-dark-color-theme.json'), 'utf8'));
        assert.equal(theme.name, 'Lumen My Ocean Dark');
        assert.equal(theme.colors['button.background'], '#FF7A00');
        assert.ok(readdirSync(join(dir, 'out/dist/alacritty')).includes('lumen-my-ocean-light.toml'));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('VS Code semantic token keys are standard types and modifiers', () => {
    const types = new Set(['namespace', 'class', 'enum', 'interface', 'struct', 'typeParameter', 'type', 'parameter', 'variable', 'property', 'enumMember', 'decorator', 'event', 'function', 'method', 'macro', 'label', 'comment', 'string', 'keyword', 'number', 'regexp', 'operator', 'selfKeyword', '*']);
    const mods = new Set(['declaration', 'definition', 'readonly', 'static', 'deprecated', 'abstract', 'async', 'modification', 'documentation', 'defaultLibrary']);
    const theme = JSON.parse(readFileSync(join(ROOT, 'dist/vscode/themes/lumen-luminare-dark-color-theme.json'), 'utf8'));
    for (const key of Object.keys(theme.semanticTokenColors)) {
        const [type, ...m] = key.split('.');
        assert.ok(types.has(type), key);
        for (const mod of m) assert.ok(mods.has(mod), key);
    }
});
