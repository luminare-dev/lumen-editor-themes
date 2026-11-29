// Sublime Text colour schemes (.sublime-color-scheme). The scope rules are the VS Code TextMate
// rules (both editors use TextMate scope names), so the two stay in step.
import { withAlpha } from '../color.mjs';
import { tokenColors } from './vscode.mjs';

export function scheme(v) {
    const { ui, syntax: s, diff } = v.palette;
    const rules = tokenColors(v).map((r) => {
        const rule = { name: r.name, scope: r.scope.join(', ') };
        if (r.settings.foreground) rule.foreground = r.settings.foreground;
        if (r.settings.fontStyle !== undefined) rule.font_style = r.settings.fontStyle;
        return rule;
    });
    return {
        name: v.name,
        author: 'Luminare Development',
        variables: {},
        globals: {
            background: ui.bg,
            foreground: ui.fg,
            caret: ui.cursor,
            line_highlight: ui.lineHighlight,
            selection: ui.selection,
            selection_border: ui.selection,
            inactive_selection: ui.selectionInactive,
            gutter: ui.bg,
            gutter_foreground: ui.fgSubtle,
            gutter_foreground_highlight: ui.fg,
            invisibles: ui.indentGuideActive,
            guide: ui.indentGuide,
            active_guide: ui.indentGuideActive,
            stack_guide: ui.indentGuide,
            rulers: ui.indentGuide,
            find_highlight: ui.findMatch,
            find_highlight_foreground: ui.fg,
            highlight: ui.warning,
            accent: ui.accent,
            brackets_options: 'underline',
            brackets_foreground: ui.accentText,
            bracket_contents_options: 'underline',
            bracket_contents_foreground: ui.accentText,
            tags_options: 'stippled_underline',
            tags_foreground: s.tag,
            shadow: v.mode === 'dark' ? '#00000066' : '#0F172A1F',
            line_diff_width: '2',
            line_diff_added: diff.added,
            line_diff_modified: diff.changed,
            line_diff_deleted: diff.removed,
            popup_css: `html { background-color: ${ui.bgRaised}; color: ${ui.fg}; } a { color: ${ui.accentText}; }`,
            misspelling: s.error,
            fold_marker: ui.fgMuted,
            minimap_border: ui.border,
            scroll_highlight: withAlpha(ui.fgMuted, 0.3),
            scroll_selected_highlight: withAlpha(ui.accent, 0.5),
        },
        rules,
    };
}

export function build(variants, ctx) {
    const files = {};
    for (const v of variants) files[`dist/sublime-text/${v.id}.sublime-color-scheme`] = ctx.json(scheme(v));
    return files;
}
