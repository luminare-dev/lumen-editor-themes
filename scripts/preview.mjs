// Headless HTML previews of the generated themes (no editors needed). CI renders them to PNG
// with Chromium (ci/playwright/screenshots.mjs).
//
//   node scripts/preview.mjs out/previews
//
// Each editor style takes its colours from that editor's own generated theme object: the VS Code
// preview resolves TextMate scopes against tokenColors, the JetBrains one reads the editor
// scheme attributes, Neovim the highlight groups, Zed its syntax styles, Sublime its rules.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { presetVariants } from './build.mjs';
import { ANSI_NAMES } from '../generator/palette.mjs';
import * as jetbrains from '../generator/targets/jetbrains.mjs';
import * as neovim from '../generator/targets/neovim.mjs';
import * as sublime from '../generator/targets/sublime.mjs';
import * as vscode from '../generator/targets/vscode.mjs';
import * as zed from '../generator/targets/zed.mjs';

// kind: [TextMate scope, JetBrains attribute, Treesitter capture, Zed syntax key]
const KINDS = {
    kw: ['keyword.control', 'DEFAULT_KEYWORD', '@keyword', 'keyword'],
    st: ['storage.type', 'DEFAULT_KEYWORD', '@keyword', 'keyword'],
    fn: ['entity.name.function', 'DEFAULT_FUNCTION_DECLARATION', '@function', 'function'],
    call: ['entity.name.function', 'DEFAULT_FUNCTION_CALL', '@function.call', 'function'],
    ty: ['entity.name.type', 'DEFAULT_CLASS_NAME', '@type', 'type'],
    tyb: ['support.type.primitive', 'DEFAULT_CLASS_REFERENCE', '@type.builtin', 'type'],
    str: ['string.quoted.double', 'DEFAULT_STRING', '@string', 'string'],
    num: ['constant.numeric', 'DEFAULT_NUMBER', '@number', 'number'],
    con: ['constant.language', 'DEFAULT_CONSTANT', '@boolean', 'boolean'],
    prop: ['variable.other.property', 'DEFAULT_INSTANCE_FIELD', '@property', 'property'],
    par: ['variable.parameter', 'DEFAULT_PARAMETER', '@variable.parameter', 'variable.parameter'],
    v: ['variable.other.readwrite', 'DEFAULT_LOCAL_VARIABLE', '@variable', 'variable'],
    op: ['keyword.operator', 'DEFAULT_OPERATION_SIGN', '@operator', 'operator'],
    p: ['punctuation.separator', 'DEFAULT_BRACES', '@punctuation.bracket', 'punctuation'],
    c: ['comment.line', 'DEFAULT_LINE_COMMENT', '@comment', 'comment'],
    dec: ['meta.decorator', 'DEFAULT_METADATA', '@attribute', 'attribute'],
    esc: ['constant.character.escape', 'DEFAULT_VALID_STRING_ESCAPE', '@string.escape', 'string.escape'],
    re: ['string.regexp', 'DEFAULT_STRING', '@string.regexp', 'string.regex'],
};

// «kind|text» marks a token; everything else is plain text.
const SAMPLE = [
    '«c|// Fetch the server status and retry on failure.»',
    '«kw|import» «p|{» «v|retry» «p|}» «kw|from» «str|"./net"»«p|;»',
    '',
    '«st|interface» «ty|Status» «p|{»',
    '  «prop|name»«p|:» «tyb|string»«p|;»',
    '  «prop|online»«p|:» «tyb|boolean»«p|;»',
    '  «prop|players»«p|:» «tyb|number»«p|;»',
    '«p|}»',
    '',
    '«dec|@cached»«p|(»«num|30»«p|)»',
    '«kw|export» «st|async» «st|function» «fn|fetchStatus»«p|(»«par|host»«p|:» «tyb|string»«p|,» «par|tries» «op|=» «num|3»«p|):» «ty|Promise»«p|<»«ty|Status»«p|>» «p|{»',
    '  «st|const» «v|url» «op|=» «str|`https://${»«v|host»«str|}/api/status`»«p|;»',
    '  «kw|for» «p|(»«st|let» «v|i» «op|=» «num|0»«p|;» «v|i» «op|<» «par|tries»«p|;» «v|i»«op|++»«p|) {»',
    '    «st|const» «v|res» «op|=» «kw|await» «call|retry»«p|(() =>» «call|fetch»«p|(»«v|url»«p|));»',
    '    «kw|if» «p|(»«v|res»«p|.»«prop|ok»«p|)» «kw|return» «p|{» «prop|name»«p|:» «par|host»«p|,» «prop|online»«p|:» «con|true»«p|,» «prop|players»«p|:» «v|res»«p|.»«prop|count» «p|};»',
    '  «p|}»',
    '  «kw|throw» «kw|new» «ty|Error»«p|(»«str|"unreachable: "» «op|+» «par|host»«p|.»«call|replace»«p|(»«re|/\\s+/g»«p|,» «str|"»«esc|\\n»«str|"»«p|));»',
    '«p|}»',
];
const GUTTER = { 13: 'added', 15: 'changed' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function parse(line) {
    const out = [];
    const rx = /«(\w+)\|(.*?)»/g;
    let last = 0;
    let m;
    while ((m = rx.exec(line))) {
        if (m.index > last) out.push([null, line.slice(last, m.index)]);
        out.push([m[1], m[2]]);
        last = rx.lastIndex;
    }
    if (last < line.length) out.push([null, line.slice(last)]);
    return out;
}

/** TextMate rule lookup: the rule whose scope is the longest dot-prefix of `scope`. */
function textmate(rules, scope) {
    let best = null;
    for (const rule of rules) {
        const scopes = Array.isArray(rule.scope) ? rule.scope : rule.scope.split(/,\s*/);
        for (const s of scopes) {
            if ((scope === s || scope.startsWith(`${s}.`)) && (!best || s.length > best.len)) best = { len: s.length, rule };
        }
    }
    if (!best) return {};
    const st = best.rule.settings ?? best.rule;
    const fontStyle = st.fontStyle ?? st.font_style ?? '';
    return { fg: st.foreground, italic: fontStyle.includes('italic'), bold: fontStyle.includes('bold') };
}

function styleFns(v) {
    const p = v.palette;
    const vs = vscode.theme(v);
    const jb = jetbrains.schemeAttributes(v);
    const nv = neovim.groups(v);
    const zd = zed.style(v);
    const sb = sublime.scheme(v);
    const hex = (h) => h;
    const nvResolve = (name) => {
        let g = nv[name];
        while (g && g.link) g = nv[g.link];
        return g ?? {};
    };
    return {
        vscode: {
            label: 'VS Code', bg: vs.colors['editor.background'], fg: vs.colors['editor.foreground'],
            line: vs.colors['editor.lineHighlightBackground'], ln: vs.colors['editorLineNumber.foreground'],
            chrome: vs.colors['titleBar.activeBackground'], side: vs.colors['sideBar.background'], border: vs.colors['editorGroup.border'],
            tab: vs.colors['tab.inactiveBackground'], accent: vs.colors['tab.activeBorderTop'], muted: vs.colors['sideBar.foreground'],
            token: (k) => textmate(vs.tokenColors, KINDS[k][0]),
        },
        jetbrains: {
            label: 'JetBrains IDEs', bg: hex(jb.TEXT.BACKGROUND), fg: jb.TEXT.FOREGROUND, line: p.ui.lineHighlight, ln: p.ui.fgSubtle,
            chrome: p.ui.bgChrome, side: p.ui.bgAlt, border: p.ui.border, tab: p.ui.bgAlt, accent: p.ui.accent, muted: p.ui.fgMuted,
            token: (k) => {
                const a = jb[KINDS[k][1]] ?? {};
                return { fg: a.FOREGROUND, italic: a.FONT_TYPE === 2 || a.FONT_TYPE === 3, bold: a.FONT_TYPE === 1 || a.FONT_TYPE === 3 };
            },
        },
        neovim: {
            label: 'Neovim', bg: nv.Normal.bg, fg: nv.Normal.fg, line: nv.CursorLine.bg, ln: nv.LineNr.fg,
            chrome: nv.StatusLine.bg, side: nv.NvimTreeNormal.bg, border: nv.WinSeparator.fg, tab: nv.TabLine.bg, accent: p.ui.accent, muted: nv.StatusLine.fg,
            token: (k) => {
                const g = nvResolve(KINDS[k][2]);
                return { fg: g.fg, italic: !!g.italic, bold: !!g.bold };
            },
        },
        zed: {
            label: 'Zed', bg: zd['editor.background'], fg: zd['editor.foreground'], line: zd['editor.active_line.background'], ln: zd['editor.line_number'],
            chrome: zd['title_bar.background'], side: zd['panel.background'], border: zd.border, tab: zd['tab.inactive_background'], accent: zd['border.selected'], muted: zd['text.muted'],
            token: (k) => {
                const s = zd.syntax[KINDS[k][3]] ?? {};
                return { fg: s.color, italic: s.font_style === 'italic', bold: (s.font_weight ?? 400) >= 600 };
            },
        },
        sublime: {
            label: 'Sublime Text', bg: sb.globals.background, fg: sb.globals.foreground, line: sb.globals.line_highlight, ln: sb.globals.gutter_foreground,
            chrome: p.ui.bgChrome, side: p.ui.bgAlt, border: p.ui.border, tab: p.ui.bgAlt, accent: sb.globals.accent, muted: p.ui.fgMuted,
            token: (k) => textmate(sb.rules, KINDS[k][0]),
        },
    };
}

function codeHtml(s, diff) {
    return SAMPLE.map((line, i) => {
        const n = i + 1;
        const spans = parse(line)
            .map(([kind, text]) => {
                if (!kind) return esc(text);
                const t = s.token(kind);
                const css = [`color:${t.fg ?? s.fg}`, t.italic ? 'font-style:italic' : '', t.bold ? 'font-weight:700' : ''].filter(Boolean).join(';');
                return `<span style="${css}">${esc(text)}</span>`;
            })
            .join('');
        const mark = GUTTER[n] ? `<i style="background:${GUTTER[n] === 'added' ? diff.added : diff.changed}"></i>` : '<i></i>';
        const current = n === 14;
        return `<div class="l" style="${current ? `background:${s.line}` : ''}">${mark}<b style="color:${current ? s.fg : s.ln}">${n}</b><code>${spans || ' '}</code></div>`;
    }).join('\n');
}

const BASE_CSS = `*{box-sizing:border-box;margin:0}body{font:13px/1.55 "DejaVu Sans Mono",ui-monospace,Menlo,Consolas,monospace;background:#888}
.win{width:1200px;height:720px;display:flex;flex-direction:column;overflow:hidden}
.top{height:34px;display:flex;align-items:center;gap:8px;padding:0 12px;font:12px system-ui,sans-serif}
.dots i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;opacity:.85}
.main{flex:1;display:flex;min-height:0}.side{width:220px;padding:10px 0;font:12.5px system-ui,sans-serif}
.side div{padding:3px 16px}.ed{flex:1;display:flex;flex-direction:column;min-width:0}
.tabs{height:34px;display:flex;font:12.5px system-ui,sans-serif}.tabs span{padding:8px 16px}
.code{flex:1;padding-top:8px;overflow:hidden}.l{display:flex;white-space:pre;height:21px;align-items:center}
.l i{width:3px;height:21px;margin-right:6px}.l b{width:34px;text-align:right;padding-right:16px;font-weight:400}
.status{height:24px;display:flex;align-items:center;gap:16px;padding:0 12px;font:11.5px system-ui,sans-serif}`;

function editorPage(v, style) {
    const s = styleFns(v)[style];
    const p = v.palette;
    const nvim = style === 'neovim';
    const files = ['src', '  net.ts', '  status.ts', '  main.ts', 'tests', 'package.json', 'README.md'];
    const side = nvim
        ? ''
        : `<div class="side" style="background:${s.side};color:${s.muted};border-right:1px solid ${s.border}">${files
              .map((f, i) => `<div style="${i === 2 ? `background:${p.ui.selection};color:${p.ui.fg}` : ''}">${esc(f)}</div>`)
              .join('')}</div>`;
    const tabs = nvim
        ? ''
        : `<div class="tabs" style="background:${s.tab};border-bottom:1px solid ${s.border}"><span style="background:${s.bg};color:${s.fg};box-shadow:inset 0 2px 0 ${s.accent}">status.ts</span><span style="color:${s.muted}">net.ts</span></div>`;
    const status = nvim
        ? `<div class="status" style="background:${s.chrome};color:${s.muted}"><span style="background:${p.ui.accent};color:${p.ui.accentFg};padding:0 10px;font-weight:700">NORMAL</span><span>status.ts</span><span style="color:${p.syntax.error}">● 1</span><span style="color:${p.syntax.warning}">▲ 2</span><span style="margin-left:auto">14:5</span></div>`
        : `<div class="status" style="background:${s.chrome};color:${s.muted};border-top:1px solid ${s.border}"><span>main</span><span style="color:${p.syntax.error}">⊗ 1</span><span style="color:${p.syntax.warning}">⚠ 2</span><span style="margin-left:auto">${esc(v.name)} · ${s.label}</span></div>`;
    const top = nvim
        ? ''
        : `<div class="top" style="background:${s.chrome};color:${s.muted};border-bottom:1px solid ${s.border}"><span class="dots"><i style="background:${p.ansi.red}"></i><i style="background:${p.ansi.yellow}"></i><i style="background:${p.ansi.green}"></i></span><span>lumen-demo — status.ts</span></div>`;
    return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(v.name)} ${s.label}</title><style>${BASE_CSS}</style></head>
<body><div class="win" style="background:${s.bg};color:${s.fg}">${top}<div class="main">${side}<div class="ed">${tabs}<div class="code">${codeHtml(s, p.diff)}${
        nvim ? Array.from({ length: 8 }, () => `<div class="l"><i></i><b style="color:${p.ui.indentGuideActive}">~</b></div>`).join('') : ''
    }</div></div></div>${status}</div></body></html>
`;
}

function terminalPage(variants) {
    const lines = (v) => {
        const a = v.palette.ansi;
        const t = v.palette.terminal;
        const c = (name, text, bold) => `<span style="color:${a[name]};${bold ? 'font-weight:700' : ''}">${esc(text)}</span>`;
        return [
            `${c('green', 'paul@lumen', true)}:${c('blue', '~/lumen-editor-themes', true)}$ git status -sb`,
            `${c('green', '## main')}...${c('red', 'origin/main')} [ahead 1]`,
            ` ${c('red', 'M')} generator/palette.mjs`,
            `${c('green', 'A')}  tests/js/palette.test.mjs`,
            `${c('brightBlack', '# 2 files changed')}`,
            `${c('green', 'paul@lumen', true)}:${c('blue', '~/lumen-editor-themes', true)}$ ls`,
            `${c('blue', 'colors', true)}  ${c('blue', 'dist', true)}  ${c('cyan', 'link.md')}  ${c('green', 'build.sh', true)}  ${c('magenta', 'preview.png')}  ${c('yellow', 'notes.txt')}`,
            `${c('yellow', 'warning')}: ${c('white', 'cache is 3 days old')}   ${c('red', 'error', true)}: none`,
            `<span style="background:${t.cursor};color:${t.bg}">&nbsp;</span>`,
        ].join('\n');
    };
    const panels = variants
        .map((v) => {
            const a = v.palette.ansi;
            const sw = ANSI_NAMES.map((n) => `<i title="${n}" style="background:${a[n]}"></i>`).join('');
            return `<section style="background:${v.palette.terminal.bg};color:${v.palette.terminal.fg}"><h2 style="color:${v.palette.ui.fgMuted}">${esc(v.name)}</h2><div class="sw">${sw}</div><pre>${lines(v)}</pre></section>`;
        })
        .join('\n');
    return `<!doctype html><html><head><meta charset="utf-8"><title>Lumen terminal palettes</title><style>*{box-sizing:border-box;margin:0}
body{background:#777;width:1400px;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;font:13px/1.5 "DejaVu Sans Mono",ui-monospace,monospace}
section{padding:14px 16px;border-radius:8px}h2{font:600 12px system-ui,sans-serif;margin-bottom:8px}
.sw{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:10px}.sw i{height:20px;border-radius:3px}pre{font:inherit}</style></head>
<body>${panels}</body></html>
`;
}

export const STYLES = ['vscode', 'jetbrains', 'neovim', 'zed', 'sublime'];

function main() {
    const out = process.argv[2] ?? 'out/previews';
    mkdirSync(out, { recursive: true });
    const variants = presetVariants();
    const pages = [];
    for (const v of variants) {
        for (const style of STYLES) {
            const name = `${v.id}-${style}.html`;
            writeFileSync(join(out, name), editorPage(v, style));
            pages.push(name);
        }
    }
    writeFileSync(join(out, 'terminals.html'), terminalPage(variants));
    pages.push('terminals.html');
    writeFileSync(join(out, 'pages.json'), `${JSON.stringify(pages, null, 2)}\n`);
    console.log(`${pages.length} preview pages in ${out}`);
}

main();
