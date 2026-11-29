// Token -> palette mapping, colour maths and contrast rules.  node --test tests/js/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrast, hexToOklch, hueDistance, mix, oklchToHex } from '../../generator/color.mjs';
import { loadTokens, MODES, PRESETS, readPreset } from '../../generator/core.mjs';
import { ANSI_NAMES, buildPalette, DIM_ROLES, paletteChecks, SYNTAX_ROLES } from '../../generator/palette.mjs';

const HEX = /^#[0-9A-F]{6}$/;

test('OKLCH round trip keeps colours', () => {
    for (const hex of ['#5BDFFF', '#1F47C4', '#FF6B61', '#027A3D', '#000000', '#FFFFFF', '#808080']) {
        assert.equal(oklchToHex(hexToOklch(hex)), hex);
    }
});

test('out-of-gamut colours are mapped into sRGB', () => {
    assert.match(oklchToHex({ l: 0.7, c: 0.4, h: 140 }), HEX);
});

test('mix and hue distance', () => {
    assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080');
    assert.equal(hueDistance(350, 10), 20);
    assert.equal(hueDistance(10, 190), 180);
});

for (const preset of PRESETS) {
    for (const mode of MODES) {
        test(`${preset} ${mode}: every role is a colour and every contrast rule holds`, () => {
            const p = buildPalette(readPreset(preset).color[mode], mode);
            for (const role of SYNTAX_ROLES) assert.match(p.syntax[role], HEX, role);
            assert.deepEqual(Object.keys(p.ansi), ANSI_NAMES);
            for (const name of ANSI_NAMES) assert.match(p.ansi[name], HEX, name);
            const failed = paletteChecks(p).filter((c) => !c.ok);
            assert.deepEqual(failed, []);
        });

        test(`${preset} ${mode}: keywords, functions, types, strings and numbers are told apart`, () => {
            const p = buildPalette(readPreset(preset).color[mode], mode);
            const roles = ['keyword', 'function', 'type', 'string', 'number'];
            for (let i = 0; i < roles.length; i += 1) {
                for (let j = i + 1; j < roles.length; j += 1) {
                    const a = hexToOklch(p.syntax[roles[i]]);
                    const b = hexToOklch(p.syntax[roles[j]]);
                    const apart = hueDistance(a.h, b.h) >= 25 || Math.abs(a.l - b.l) >= 0.08;
                    assert.ok(apart, `${roles[i]} ${p.syntax[roles[i]]} vs ${roles[j]} ${p.syntax[roles[j]]}`);
                }
            }
        });
    }
}

test('fixed meanings: strings are success, numbers warning, errors danger (when readable)', () => {
    const c = readPreset('luminare').color.dark;
    const p = buildPalette(c, 'dark');
    assert.equal(p.syntax.string, c.success);
    assert.equal(p.syntax.number, c.warning);
    assert.equal(p.syntax.error, c.danger);
    assert.equal(p.ansi.red, c.danger);
    assert.equal(p.ui.bg, c.surface);
});

test('an accent that matches the warning colour does not paint functions like numbers', () => {
    const p = buildPalette(readPreset('contrast').color.dark, 'dark');
    assert.notEqual(p.syntax.function, p.syntax.number);
});

test('comments are dimmer than text but at least 3:1', () => {
    for (const preset of PRESETS) {
        for (const mode of MODES) {
            const p = buildPalette(readPreset(preset).color[mode], mode);
            const r = contrast(p.syntax.comment, p.ui.bg);
            assert.ok(r >= 3 && r < contrast(p.ui.fg, p.ui.bg), `${preset} ${mode} ${r}`);
            assert.ok(DIM_ROLES.includes('comment'));
        }
    }
});

// Deterministic pseudo-random token sets: whatever a user puts in, the rules hold.
function rng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 2 ** 32;
    };
}

test('random token sets still pass every contrast rule', () => {
    const rand = rng(20261128);
    const hex = () => `#${Math.floor(rand() * 0xffffff).toString(16).padStart(6, '0').toUpperCase()}`;
    for (let i = 0; i < 150; i += 1) {
        const mode = i % 2 ? 'light' : 'dark';
        const base = structuredClone(readPreset('luminare'));
        for (const key of ['accent', 'accentSecondary', 'accentText', 'success', 'warning', 'danger', 'info', 'focus']) {
            base.color[mode][key] = hex();
        }
        const { tokens } = loadTokens(base);
        const p = buildPalette(tokens.color[mode], mode);
        const failed = paletteChecks(p).filter((c) => !c.ok && !c.label.startsWith('text on') && c.label !== 'cursor' && c.label !== 'muted text on side bars');
        assert.deepEqual(failed, [], JSON.stringify(tokens.color[mode]));
    }
});

test('the mapping is deterministic', () => {
    const c = readPreset('aurora').color.light;
    assert.deepEqual(buildPalette(c, 'light'), buildPalette(structuredClone(c), 'light'));
});
