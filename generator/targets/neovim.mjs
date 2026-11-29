// Neovim colour scheme plugin (Lua): the repository root is the plugin (colors/ and lua/), so
// plugin managers can install it straight from GitHub. Highlight groups cover the built-in
// syntax groups, Treesitter captures, LSP semantic tokens, diagnostics, diff and common plugins.
import { mix } from '../color.mjs';
import { ANSI_NAMES } from '../palette.mjs';

export function groups(v) {
    const { ui, syntax: s, diff, ansi } = v.palette;
    const g = {};
    const set = (name, spec) => {
        g[name] = spec;
    };
    const link = (name, target) => set(name, { link: target });

    // Editor UI
    set('Normal', { fg: ui.fg, bg: ui.bg });
    set('NormalNC', { fg: ui.fg, bg: ui.bg });
    set('NormalFloat', { fg: ui.fg, bg: ui.bgRaised });
    set('FloatBorder', { fg: ui.border, bg: ui.bgRaised });
    set('FloatTitle', { fg: ui.accentText, bg: ui.bgRaised, bold: true });
    set('Cursor', { fg: ui.bg, bg: ui.cursor });
    link('lCursor', 'Cursor');
    link('CursorIM', 'Cursor');
    set('CursorLine', { bg: ui.lineHighlight });
    set('CursorColumn', { bg: ui.lineHighlight });
    set('ColorColumn', { bg: ui.bgAlt });
    set('LineNr', { fg: ui.fgSubtle });
    set('CursorLineNr', { fg: ui.fg, bold: true });
    set('SignColumn', { fg: ui.fgSubtle, bg: ui.bg });
    set('FoldColumn', { fg: ui.fgSubtle, bg: ui.bg });
    set('Folded', { fg: ui.fgMuted, bg: ui.bgAlt });
    set('VertSplit', { fg: ui.border });
    set('WinSeparator', { fg: ui.border });
    set('StatusLine', { fg: ui.fg, bg: ui.bgAlt });
    set('StatusLineNC', { fg: ui.fgSubtle, bg: ui.bgAlt });
    set('TabLine', { fg: ui.fgMuted, bg: ui.bgAlt });
    set('TabLineFill', { bg: ui.bgChrome });
    set('TabLineSel', { fg: ui.fg, bg: ui.bg, bold: true });
    set('WinBar', { fg: ui.fgMuted, bg: ui.bg });
    set('WinBarNC', { fg: ui.fgSubtle, bg: ui.bg });
    set('Pmenu', { fg: ui.fg, bg: ui.bgRaised });
    set('PmenuSel', { fg: ui.fg, bg: ui.selection, bold: true });
    set('PmenuSbar', { bg: ui.bgRaised });
    set('PmenuThumb', { bg: ui.border });
    set('PmenuKind', { fg: s.type, bg: ui.bgRaised });
    set('PmenuExtra', { fg: ui.fgMuted, bg: ui.bgRaised });
    set('Visual', { bg: ui.selection });
    set('VisualNOS', { bg: ui.selectionInactive });
    set('Search', { fg: ui.fg, bg: ui.findMatchHighlight });
    set('IncSearch', { fg: ui.bg, bg: ui.warning });
    link('CurSearch', 'IncSearch');
    set('Substitute', { fg: ui.bg, bg: ui.danger });
    set('MatchParen', { fg: ui.accentText, bg: ui.selectionInactive, bold: true });
    set('NonText', { fg: ui.indentGuideActive });
    set('Whitespace', { fg: ui.indentGuide });
    set('SpecialKey', { fg: ui.fgSubtle });
    set('EndOfBuffer', { fg: ui.bg });
    set('Directory', { fg: s.function });
    set('Title', { fg: s.heading, bold: true });
    set('Conceal', { fg: ui.fgSubtle });
    set('ErrorMsg', { fg: s.error });
    set('WarningMsg', { fg: s.warning });
    set('MoreMsg', { fg: s.string });
    set('ModeMsg', { fg: ui.fg, bold: true });
    set('Question', { fg: s.function });
    set('QuickFixLine', { bg: ui.selectionInactive, bold: true });
    set('WildMenu', { fg: ui.fg, bg: ui.selection });
    set('SpellBad', { sp: s.error, undercurl: true });
    set('SpellCap', { sp: s.warning, undercurl: true });
    set('SpellLocal', { sp: s.info, undercurl: true });
    set('SpellRare', { sp: s.hint, undercurl: true });

    // Syntax (:h group-name)
    set('Comment', { fg: s.comment, italic: true });
    set('Constant', { fg: s.constant });
    set('String', { fg: s.string });
    set('Character', { fg: s.string });
    set('Number', { fg: s.number });
    set('Boolean', { fg: s.constant });
    set('Float', { fg: s.number });
    set('Identifier', { fg: s.variable });
    set('Function', { fg: s.function });
    set('Statement', { fg: s.keyword });
    link('Conditional', 'Statement');
    link('Repeat', 'Statement');
    link('Label', 'Statement');
    set('Operator', { fg: s.operator });
    set('Keyword', { fg: s.keyword });
    link('Exception', 'Statement');
    set('PreProc', { fg: s.decorator });
    link('Include', 'Keyword');
    link('Define', 'PreProc');
    link('Macro', 'PreProc');
    link('PreCondit', 'PreProc');
    set('Type', { fg: s.type });
    link('StorageClass', 'Keyword');
    link('Structure', 'Type');
    link('Typedef', 'Type');
    set('Special', { fg: s.escape });
    link('SpecialChar', 'Special');
    set('Tag', { fg: s.tag });
    set('Delimiter', { fg: s.punctuation });
    set('SpecialComment', { fg: s.comment, bold: true });
    set('Debug', { fg: s.warning });
    set('Underlined', { underline: true });
    set('Ignore', { fg: ui.fgSubtle });
    set('Error', { fg: s.error });
    set('Todo', { fg: ui.bg, bg: s.warning, bold: true });
    set('Added', { fg: diff.added });
    set('Changed', { fg: diff.changed });
    set('Removed', { fg: diff.removed });

    // Diff
    set('DiffAdd', { bg: diff.addedBg });
    set('DiffChange', { bg: diff.changedBg });
    set('DiffDelete', { fg: diff.removed, bg: diff.removedBg });
    set('DiffText', { bg: mix(ui.info, ui.bg, 0.3) });
    link('diffAdded', 'Added');
    link('diffRemoved', 'Removed');
    link('diffChanged', 'Changed');
    set('diffFile', { fg: s.function, bold: true });
    set('diffLine', { fg: s.keyword });

    // Diagnostics
    const diag = { Error: s.error, Warn: s.warning, Info: s.info, Hint: s.hint, Ok: s.string };
    for (const [k, color] of Object.entries(diag)) {
        set(`Diagnostic${k}`, { fg: color });
        set(`DiagnosticVirtualText${k}`, { fg: color, bg: mix(color, ui.bg, 0.1) });
        set(`DiagnosticUnderline${k}`, { sp: color, undercurl: true });
        link(`DiagnosticFloating${k}`, `Diagnostic${k}`);
        link(`DiagnosticSign${k}`, `Diagnostic${k}`);
    }
    set('DiagnosticUnnecessary', { fg: s.comment });
    set('DiagnosticDeprecated', { sp: ui.fgMuted, strikethrough: true });
    set('LspReferenceText', { bg: ui.wordHighlight });
    set('LspReferenceRead', { bg: ui.wordHighlight });
    set('LspReferenceWrite', { bg: ui.selectionInactive });
    set('LspInlayHint', { fg: s.comment, bg: ui.lineHighlight, italic: true });
    set('LspCodeLens', { fg: s.comment });
    set('LspSignatureActiveParameter', { fg: s.parameter, bold: true });

    // Treesitter captures (:h treesitter-highlight-groups)
    const ts = {
        '@variable': { fg: s.variable },
        '@variable.builtin': { fg: s.keyword, italic: true },
        '@variable.parameter': { fg: s.parameter, italic: true },
        '@variable.parameter.builtin': { fg: s.parameter, italic: true },
        '@variable.member': { fg: s.property },
        '@constant': { fg: s.constant },
        '@constant.builtin': { fg: s.constant },
        '@constant.macro': { fg: s.decorator },
        '@module': { fg: s.namespace },
        '@module.builtin': { fg: s.namespace, italic: true },
        '@label': { fg: s.keyword },
        '@string': { fg: s.string },
        '@string.documentation': { fg: s.comment, italic: true },
        '@string.regexp': { fg: s.regexp },
        '@string.escape': { fg: s.escape },
        '@string.special': { fg: s.escape },
        '@string.special.symbol': { fg: s.constant },
        '@string.special.url': { fg: s.link, underline: true },
        '@string.special.path': { fg: s.string },
        '@character': { fg: s.string },
        '@character.special': { fg: s.escape },
        '@boolean': { fg: s.constant },
        '@number': { fg: s.number },
        '@number.float': { fg: s.number },
        '@type': { fg: s.type },
        '@type.builtin': { fg: s.type, italic: true },
        '@type.definition': { fg: s.type },
        '@attribute': { fg: s.decorator },
        '@attribute.builtin': { fg: s.decorator, italic: true },
        '@property': { fg: s.property },
        '@function': { fg: s.function },
        '@function.builtin': { fg: s.function, italic: true },
        '@function.call': { fg: s.function },
        '@function.macro': { fg: s.decorator },
        '@function.method': { fg: s.function },
        '@function.method.call': { fg: s.function },
        '@constructor': { fg: s.type },
        '@operator': { fg: s.operator },
        '@keyword': { fg: s.keyword },
        '@keyword.coroutine': { fg: s.keyword, italic: true },
        '@keyword.function': { fg: s.keyword },
        '@keyword.operator': { fg: s.keyword },
        '@keyword.import': { fg: s.keyword },
        '@keyword.type': { fg: s.keyword },
        '@keyword.modifier': { fg: s.keyword },
        '@keyword.repeat': { fg: s.keyword },
        '@keyword.return': { fg: s.keyword },
        '@keyword.debug': { fg: s.warning },
        '@keyword.exception': { fg: s.keyword },
        '@keyword.conditional': { fg: s.keyword },
        '@keyword.directive': { fg: s.decorator },
        '@punctuation.delimiter': { fg: s.punctuation },
        '@punctuation.bracket': { fg: s.punctuation },
        '@punctuation.special': { fg: s.keyword },
        '@comment': { fg: s.comment, italic: true },
        '@comment.documentation': { fg: s.comment, italic: true },
        '@comment.error': { fg: s.error, bold: true },
        '@comment.warning': { fg: s.warning, bold: true },
        '@comment.todo': { fg: s.warning, bold: true },
        '@comment.note': { fg: s.info, bold: true },
        '@markup.strong': { bold: true },
        '@markup.italic': { italic: true },
        '@markup.strikethrough': { strikethrough: true },
        '@markup.underline': { underline: true },
        '@markup.heading': { fg: s.heading, bold: true },
        '@markup.quote': { fg: s.comment, italic: true },
        '@markup.math': { fg: s.number },
        '@markup.link': { fg: s.link },
        '@markup.link.label': { fg: s.function },
        '@markup.link.url': { fg: s.link, underline: true },
        '@markup.raw': { fg: s.string },
        '@markup.list': { fg: s.keyword },
        '@markup.list.checked': { fg: s.string },
        '@markup.list.unchecked': { fg: ui.fgMuted },
        '@diff.plus': { fg: diff.added },
        '@diff.minus': { fg: diff.removed },
        '@diff.delta': { fg: diff.changed },
        '@tag': { fg: s.tag },
        '@tag.builtin': { fg: s.tag },
        '@tag.attribute': { fg: s.attribute, italic: true },
        '@tag.delimiter': { fg: s.punctuation },
    };
    for (const [k, spec] of Object.entries(ts)) set(k, spec);

    // LSP semantic tokens (:h lsp-semantic-highlight); most link to the Treesitter groups.
    const lsp = {
        '@lsp.type.class': '@type', '@lsp.type.comment': '@comment', '@lsp.type.decorator': '@attribute',
        '@lsp.type.enum': '@type', '@lsp.type.enumMember': '@constant', '@lsp.type.function': '@function',
        '@lsp.type.interface': '@type', '@lsp.type.macro': '@constant.macro', '@lsp.type.method': '@function.method',
        '@lsp.type.namespace': '@module', '@lsp.type.parameter': '@variable.parameter', '@lsp.type.property': '@property',
        '@lsp.type.struct': '@type', '@lsp.type.type': '@type', '@lsp.type.typeParameter': '@type.definition',
        '@lsp.type.variable': '@variable', '@lsp.type.keyword': '@keyword', '@lsp.type.string': '@string',
        '@lsp.type.number': '@number', '@lsp.type.regexp': '@string.regexp', '@lsp.type.operator': '@operator',
        '@lsp.mod.readonly': '@constant', '@lsp.typemod.function.defaultLibrary': '@function.builtin',
        '@lsp.typemod.variable.defaultLibrary': '@variable.builtin', '@lsp.typemod.variable.readonly': '@constant',
    };
    for (const [k, target] of Object.entries(lsp)) link(k, target);
    set('@lsp.mod.deprecated', { strikethrough: true });

    // Plugins
    set('GitSignsAdd', { fg: diff.added });
    set('GitSignsChange', { fg: diff.changed });
    set('GitSignsDelete', { fg: diff.removed });
    set('GitSignsCurrentLineBlame', { fg: s.comment, italic: true });
    set('TelescopeNormal', { fg: ui.fg, bg: ui.bgRaised });
    set('TelescopeBorder', { fg: ui.border, bg: ui.bgRaised });
    set('TelescopeTitle', { fg: ui.accentFg, bg: ui.accent, bold: true });
    set('TelescopeSelection', { fg: ui.fg, bg: ui.selection });
    set('TelescopeMatching', { fg: ui.accentText, bold: true });
    set('TelescopePromptPrefix', { fg: ui.accentText });
    set('NvimTreeNormal', { fg: ui.fgMuted, bg: ui.bgAlt });
    set('NvimTreeFolderName', { fg: s.function });
    set('NvimTreeFolderIcon', { fg: s.function });
    set('NvimTreeOpenedFolderName', { fg: s.function, bold: true });
    set('NvimTreeRootFolder', { fg: s.keyword, bold: true });
    set('NvimTreeGitDirty', { fg: diff.changed });
    set('NvimTreeGitNew', { fg: diff.added });
    set('NvimTreeGitDeleted', { fg: diff.removed });
    set('NvimTreeIndentMarker', { fg: ui.indentGuide });
    set('NeoTreeNormal', { fg: ui.fgMuted, bg: ui.bgAlt });
    set('NeoTreeNormalNC', { fg: ui.fgMuted, bg: ui.bgAlt });
    set('NeoTreeDirectoryName', { fg: s.function });
    set('NeoTreeDirectoryIcon', { fg: s.function });
    set('NeoTreeRootName', { fg: s.keyword, bold: true });
    set('NeoTreeGitAdded', { fg: diff.added });
    set('NeoTreeGitModified', { fg: diff.changed });
    set('NeoTreeGitDeleted', { fg: diff.removed });
    set('NeoTreeGitUntracked', { fg: s.string, italic: true });
    set('NeoTreeIndentMarker', { fg: ui.indentGuide });
    set('WhichKey', { fg: s.function });
    set('WhichKeyGroup', { fg: s.keyword });
    set('WhichKeyDesc', { fg: ui.fg });
    set('WhichKeySeparator', { fg: ui.fgSubtle });
    set('WhichKeyNormal', { bg: ui.bgRaised });
    set('IblIndent', { fg: ui.indentGuide });
    set('IblScope', { fg: ui.indentGuideActive });
    set('CmpItemAbbr', { fg: ui.fg });
    set('CmpItemAbbrDeprecated', { fg: ui.fgSubtle, strikethrough: true });
    set('CmpItemAbbrMatch', { fg: ui.accentText, bold: true });
    set('CmpItemAbbrMatchFuzzy', { fg: ui.accentText });
    set('CmpItemMenu', { fg: ui.fgMuted });
    const kinds = {
        Text: s.variable, Method: s.function, Function: s.function, Constructor: s.type, Field: s.property,
        Variable: s.variable, Class: s.type, Interface: s.type, Module: s.namespace, Property: s.property,
        Unit: s.number, Value: s.number, Enum: s.type, Keyword: s.keyword, Snippet: s.string, Color: s.constant,
        File: s.function, Reference: s.link, Folder: s.function, EnumMember: s.constant, Constant: s.constant,
        Struct: s.type, Event: s.property, Operator: s.operator, TypeParameter: s.type,
    };
    for (const [k, color] of Object.entries(kinds)) {
        set(`CmpItemKind${k}`, { fg: color });
        link(`BlinkCmpKind${k}`, `CmpItemKind${k}`);
    }
    link('BlinkCmpMenu', 'Pmenu');
    link('BlinkCmpMenuSelection', 'PmenuSel');
    link('BlinkCmpLabelMatch', 'CmpItemAbbrMatch');
    set('MiniStatuslineModeNormal', { fg: ui.accentFg, bg: ui.accent, bold: true });
    set('MiniStatuslineModeInsert', { fg: ui.bg, bg: s.string, bold: true });
    set('MiniStatuslineModeVisual', { fg: ui.bg, bg: s.keyword, bold: true });
    set('MiniStatuslineModeCommand', { fg: ui.bg, bg: s.number, bold: true });
    set('LazyNormal', { fg: ui.fg, bg: ui.bgRaised });
    set('MasonNormal', { fg: ui.fg, bg: ui.bgRaised });
    set('NotifyBackground', { bg: ui.bgRaised });
    return g;
}

/** Groups that lose their background with `transparent = true`. */
export const TRANSPARENT = ['Normal', 'NormalNC', 'SignColumn', 'FoldColumn', 'EndOfBuffer', 'WinBar', 'WinBarNC', 'NvimTreeNormal', 'NeoTreeNormal', 'NeoTreeNormalNC', 'StatusLine', 'TabLineFill'];

const luaKey = (k) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : `["${k}"]`);
const luaValue = (val) => (typeof val === 'string' ? `"${val}"` : String(val));
const luaTable = (obj) => `{ ${Object.entries(obj).map(([k, val]) => `${luaKey(k)} = ${luaValue(val)}`).join(', ')} }`;

export function themeLua(v) {
    const g = groups(v);
    const p = v.palette;
    const palette = { ...p.ui, ...Object.fromEntries(Object.entries(p.syntax).map(([k, val]) => [`syntax_${k}`, val])), ...Object.fromEntries(Object.entries(p.diff).map(([k, val]) => [`diff_${k}`, val])) };
    const lines = [
        `-- ${v.name}: generated by scripts/build.mjs from the Lumen tokens. Do not edit.`,
        'return {',
        `  name = "${v.id}",`,
        `  background = "${v.mode}",`,
        `  palette = ${luaTable(palette)},`,
        `  terminal = { ${ANSI_NAMES.map((n) => `"${p.ansi[n]}"`).join(', ')} },`,
        '  groups = {',
    ];
    for (const [name, spec] of Object.entries(g)) lines.push(`    ${luaKey(name)} = ${luaTable(spec)},`);
    lines.push('  },', '}');
    return `${lines.join('\n')}\n`;
}

export function initLua(variants) {
    const ids = variants.map((v) => `"${v.id}"`).join(', ');
    const presets = [...new Set(variants.map((v) => v.preset))].map((p) => `"${p}"`).join(', ');
    return `-- Lumen colour schemes for Neovim. Generated by scripts/build.mjs; edit generator/targets/neovim.mjs.
--
--   require("lumen").setup({ preset = "luminare", transparent = false, italic = true,
--                            overrides = function(palette) return {} end })
--   vim.cmd.colorscheme("lumen")              -- preset from setup(), mode from 'background'
--   vim.cmd.colorscheme("lumen-graphite-dark") -- one fixed variant
local M = {}

M.variants = { ${ids} }
M.presets = { ${presets} }

local transparent_groups = { ${TRANSPARENT.map((n) => `"${n}"`).join(', ')} }

M.config = { preset = "luminare", transparent = false, italic = true, overrides = nil }

function M.setup(opts)
  M.config = vim.tbl_deep_extend("force", M.config, opts or {})
end

--- Loads one variant by name, e.g. "lumen-luminare-dark".
function M.load(name)
  if name == nil then
    name = "lumen-" .. M.config.preset .. "-" .. (vim.o.background == "light" and "light" or "dark")
  end
  local ok, theme = pcall(require, "lumen.themes." .. name)
  if not ok then
    vim.notify("lumen: unknown colour scheme " .. name, vim.log.levels.ERROR)
    return
  end
  if vim.g.colors_name then
    vim.cmd("hi clear")
  end
  vim.o.termguicolors = true
  vim.o.background = theme.background
  vim.g.colors_name = name

  local groups = vim.deepcopy(theme.groups)
  if M.config.transparent then
    for _, group in ipairs(transparent_groups) do
      if groups[group] then
        groups[group].bg = nil
      end
    end
  end
  if not M.config.italic then
    for _, spec in pairs(groups) do
      spec.italic = nil
    end
  end
  if type(M.config.overrides) == "function" then
    for group, spec in pairs(M.config.overrides(theme.palette) or {}) do
      groups[group] = spec
    end
  end
  for group, spec in pairs(groups) do
    vim.api.nvim_set_hl(0, group, spec)
  end
  for i, color in ipairs(theme.terminal) do
    vim.g["terminal_color_" .. (i - 1)] = color
  end
end

--- The palette of a variant (for statuslines and your own highlight groups).
function M.palette(name)
  return require("lumen.themes." .. name).palette
end

return M
`;
}

export function lualine(v) {
    const p = v.palette;
    const section = (accent) => `{ a = { fg = "${p.ui.bg}", bg = "${accent}", gui = "bold" }, b = { fg = "${p.ui.fg}", bg = "${p.ui.bgRaised}" }, c = { fg = "${p.ui.fgMuted}", bg = "${p.ui.bgAlt}" } }`;
    return `-- lualine theme for ${v.name}. Generated by scripts/build.mjs.
return {
  normal = ${section(p.ui.accent)},
  insert = ${section(p.syntax.string)},
  visual = ${section(p.syntax.keyword)},
  replace = ${section(p.syntax.error)},
  command = ${section(p.syntax.number)},
  inactive = { a = { fg = "${p.ui.fgSubtle}", bg = "${p.ui.bgAlt}" }, b = { fg = "${p.ui.fgSubtle}", bg = "${p.ui.bgAlt}" }, c = { fg = "${p.ui.fgSubtle}", bg = "${p.ui.bgAlt}" } },
}
`;
}

export function build(variants, ctx) {
    const files = {};
    for (const v of variants) {
        files[`lua/lumen/themes/${v.id}.lua`] = ctx.text(themeLua(v));
        files[`lua/lualine/themes/${v.id}.lua`] = ctx.text(lualine(v));
        files[`colors/${v.id}.lua`] = ctx.text(`-- ${v.name}. Generated by scripts/build.mjs.\nrequire("lumen").load("${v.id}")\n`);
    }
    files['lua/lumen/init.lua'] = ctx.text(initLua(variants));
    files['colors/lumen.lua'] = ctx.text('-- Lumen: preset from require("lumen").setup(), dark or light from \'background\'.\nrequire("lumen").load()\n');
    return files;
}
