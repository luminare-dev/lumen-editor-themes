// Terminal colour schemes: Windows Terminal, iTerm2, Alacritty, Kitty, WezTerm and Ghostty.
// All of them take the same 16 ANSI colours, foreground, background, cursor and selection.
import { hexToRgb } from '../color.mjs';
import { ANSI_NAMES } from '../palette.mjs';

const WT_NAMES = {
    black: 'black', red: 'red', green: 'green', yellow: 'yellow', blue: 'blue', magenta: 'purple',
    cyan: 'cyan', white: 'white', brightBlack: 'brightBlack', brightRed: 'brightRed',
    brightGreen: 'brightGreen', brightYellow: 'brightYellow', brightBlue: 'brightBlue',
    brightMagenta: 'brightPurple', brightCyan: 'brightCyan', brightWhite: 'brightWhite',
};

const t = (v) => ({ ...v.palette.terminal, ansi: v.palette.ansi, fgMuted: v.palette.ui.fgMuted, accent: v.palette.ui.accent, link: v.palette.syntax.link, bgAlt: v.palette.ui.bgAlt, border: v.palette.ui.border });
const low = (h) => h.toLowerCase();

export function windowsTerminal(v) {
    const p = t(v);
    const scheme = { name: v.name, background: p.bg, foreground: p.fg, cursorColor: p.cursor, selectionBackground: p.selection };
    for (const n of ANSI_NAMES) scheme[WT_NAMES[n]] = p.ansi[n];
    return scheme;
}

function plistColor(hex) {
    const [r, g, b] = hexToRgb(hex);
    const real = (x) => x.toFixed(6);
    return [
        '\t<dict>',
        '\t\t<key>Alpha Component</key>',
        '\t\t<real>1</real>',
        '\t\t<key>Blue Component</key>',
        `\t\t<real>${real(b)}</real>`,
        '\t\t<key>Color Space</key>',
        '\t\t<string>sRGB</string>',
        '\t\t<key>Green Component</key>',
        `\t\t<real>${real(g)}</real>`,
        '\t\t<key>Red Component</key>',
        `\t\t<real>${real(r)}</real>`,
        '\t</dict>',
    ].join('\n');
}

export function iterm(v) {
    const p = t(v);
    const entries = {};
    ANSI_NAMES.forEach((n, i) => {
        entries[`Ansi ${i} Color`] = p.ansi[n];
    });
    Object.assign(entries, {
        'Background Color': p.bg,
        'Badge Color': p.accent,
        'Bold Color': p.fg,
        'Cursor Color': p.cursor,
        'Cursor Guide Color': p.bgAlt,
        'Cursor Text Color': p.bg,
        'Foreground Color': p.fg,
        'Link Color': p.link,
        'Selected Text Color': p.fg,
        'Selection Color': p.selection,
    });
    const keys = Object.keys(entries).sort();
    const body = keys.map((k) => `\t<key>${k}</key>\n${plistColor(entries[k])}`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
${body}
</dict>
</plist>
`;
}

export function alacritty(v) {
    const p = t(v);
    const a = p.ansi;
    const q = (h) => `"${low(h)}"`;
    const group = (prefix) =>
        ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
            .map((n) => `${n} = ${q(a[prefix ? `bright${n[0].toUpperCase()}${n.slice(1)}` : n])}`)
            .join('\n');
    return `# ${v.name} for Alacritty (https://alacritty.org/config-alacritty.html).
# Import it from alacritty.toml:  [general] import = ["~/.config/alacritty/themes/${v.id}.toml"]

[colors.primary]
background = ${q(p.bg)}
foreground = ${q(p.fg)}
dim_foreground = ${q(p.fgMuted)}

[colors.cursor]
text = ${q(p.bg)}
cursor = ${q(p.cursor)}

[colors.vi_mode_cursor]
text = ${q(p.bg)}
cursor = ${q(p.accent)}

[colors.selection]
text = "CellForeground"
background = ${q(p.selection)}

[colors.search.matches]
foreground = ${q(p.bg)}
background = ${q(a.yellow)}

[colors.search.focused_match]
foreground = ${q(p.bg)}
background = ${q(a.brightYellow)}

[colors.hints.start]
foreground = ${q(p.bg)}
background = ${q(a.yellow)}

[colors.hints.end]
foreground = ${q(p.bg)}
background = ${q(p.fgMuted)}

[colors.footer_bar]
foreground = ${q(p.fg)}
background = ${q(p.bgAlt)}

[colors.normal]
${group(false)}

[colors.bright]
${group(true)}
`;
}

export function kitty(v) {
    const p = t(v);
    const lines = [
        `# ${v.name} for kitty (https://sw.kovidgoyal.net/kitty/conf/#color-scheme).`,
        `# Use it with:  include themes/${v.id}.conf  (in kitty.conf)`,
        '',
        `foreground ${low(p.fg)}`,
        `background ${low(p.bg)}`,
        `selection_foreground none`,
        `selection_background ${low(p.selection)}`,
        `cursor ${low(p.cursor)}`,
        `cursor_text_color ${low(p.bg)}`,
        `url_color ${low(p.link)}`,
        `active_border_color ${low(p.accent)}`,
        `inactive_border_color ${low(p.border)}`,
        `bell_border_color ${low(p.ansi.yellow)}`,
        `active_tab_foreground ${low(p.fg)}`,
        `active_tab_background ${low(p.bg)}`,
        `inactive_tab_foreground ${low(p.fgMuted)}`,
        `inactive_tab_background ${low(p.bgAlt)}`,
        `tab_bar_background ${low(p.bgAlt)}`,
        `mark1_foreground ${low(p.bg)}`,
        `mark1_background ${low(p.ansi.blue)}`,
        `mark2_foreground ${low(p.bg)}`,
        `mark2_background ${low(p.ansi.magenta)}`,
        `mark3_foreground ${low(p.bg)}`,
        `mark3_background ${low(p.ansi.cyan)}`,
        '',
    ];
    ANSI_NAMES.forEach((n, i) => lines.push(`color${i} ${low(p.ansi[n])}`));
    return `${lines.join('\n')}\n`;
}

export function wezterm(v) {
    const p = t(v);
    const list = (names) => `[${names.map((n) => `"${low(p.ansi[n])}"`).join(', ')}]`;
    return `# ${v.name} for WezTerm (https://wezterm.org/config/appearance.html#defining-a-color-scheme-in-a-separate-file).
# Put this file in ~/.config/wezterm/colors/ and set  config.color_scheme = "${v.name}"

[colors]
foreground = "${low(p.fg)}"
background = "${low(p.bg)}"
cursor_bg = "${low(p.cursor)}"
cursor_fg = "${low(p.bg)}"
cursor_border = "${low(p.cursor)}"
selection_fg = "${low(p.fg)}"
selection_bg = "${low(p.selection)}"
scrollbar_thumb = "${low(p.border)}"
split = "${low(p.border)}"
compose_cursor = "${low(p.ansi.yellow)}"
ansi = ${list(ANSI_NAMES.slice(0, 8))}
brights = ${list(ANSI_NAMES.slice(8))}

[colors.tab_bar]
background = "${low(p.bgAlt)}"

[colors.tab_bar.active_tab]
bg_color = "${low(p.bg)}"
fg_color = "${low(p.fg)}"

[colors.tab_bar.inactive_tab]
bg_color = "${low(p.bgAlt)}"
fg_color = "${low(p.fgMuted)}"

[metadata]
name = "${v.name}"
author = "Luminare Development"
origin_url = "https://github.com/luminare-dev/lumen-editor-themes"
`;
}

export function ghostty(v) {
    const p = t(v);
    const lines = [`# ${v.name} for Ghostty (https://ghostty.org/docs/features/theme).`, `# Copy to ~/.config/ghostty/themes/${v.id} and set  theme = ${v.id}`, ''];
    ANSI_NAMES.forEach((n, i) => lines.push(`palette = ${i}=${low(p.ansi[n])}`));
    lines.push(
        `background = ${low(p.bg)}`,
        `foreground = ${low(p.fg)}`,
        `cursor-color = ${low(p.cursor)}`,
        `cursor-text = ${low(p.bg)}`,
        `selection-background = ${low(p.selection)}`,
        `selection-foreground = ${low(p.fg)}`,
    );
    return `${lines.join('\n')}\n`;
}

export function build(variants, ctx) {
    const files = {};
    const wt = [];
    for (const v of variants) {
        const scheme = windowsTerminal(v);
        wt.push(scheme);
        files[`dist/windows-terminal/${v.id}.json`] = ctx.json(scheme);
        files[`dist/iterm2/${v.id}.itermcolors`] = ctx.text(iterm(v));
        files[`dist/alacritty/${v.id}.toml`] = ctx.text(alacritty(v));
        files[`dist/kitty/${v.id}.conf`] = ctx.text(kitty(v));
        files[`dist/wezterm/${v.id}.toml`] = ctx.text(wezterm(v));
        files[`dist/ghostty/${v.id}`] = ctx.text(ghostty(v));
    }
    files['dist/windows-terminal/lumen-schemes.json'] = ctx.json({ schemes: wt });
    return files;
}
