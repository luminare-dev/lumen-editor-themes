// JetBrains IDE theme plugin: one UI theme (.theme.json) and one editor colour scheme (.xml) per
// variant, plugin.xml with a themeProvider for each, and a Gradle build (IntelliJ Platform
// Gradle Plugin) that CI turns into the plugin ZIP.
import { mix } from '../color.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = (h) => h.slice(1).toLowerCase();

export const GRADLE_PLUGIN = '2.20.1';
export const PLATFORM = '2025.3';
export const SINCE_BUILD = '243';

export function uiTheme(v) {
    const { ui, syntax } = v.palette;
    const dark = v.mode === 'dark';
    return {
        name: v.name,
        dark,
        author: 'Luminare Development',
        editorScheme: `/themes/${v.id}.xml`,
        colors: {
            bg: ui.bg,
            bgAlt: ui.bgAlt,
            bgChrome: ui.bgChrome,
            bgRaised: ui.bgRaised,
            border: ui.border,
            fg: ui.fg,
            fgMuted: ui.fgMuted,
            fgSubtle: ui.fgSubtle,
            accent: ui.accent,
            accentSecondary: ui.accentSecondary,
            accentText: ui.accentText,
            accentFg: ui.accentFg,
            focus: ui.focus,
            selection: ui.selection,
            selectionInactive: ui.selectionInactive,
            hover: ui.hover,
            success: syntax.string,
            warning: syntax.warning,
            danger: syntax.error,
            info: syntax.info,
        },
        ui: {
            '*': {
                background: 'bgAlt',
                foreground: 'fg',
                infoForeground: 'fgMuted',
                disabledForeground: 'fgSubtle',
                selectionBackground: 'selection',
                selectionForeground: 'fg',
                selectionInactiveBackground: 'selectionInactive',
                selectionBackgroundInactive: 'selectionInactive',
                hoverBackground: 'hover',
                borderColor: 'border',
                separatorColor: 'border',
                focusColor: 'focus',
                focusedBorderColor: 'focus',
                inactiveBackground: 'bgAlt',
                errorForeground: 'danger',
            },
            ActionButton: { hoverBackground: 'hover', hoverBorderColor: 'hover', pressedBackground: 'selection', pressedBorderColor: 'selection' },
            Button: {
                startBackground: 'bgRaised',
                endBackground: 'bgRaised',
                startBorderColor: 'border',
                endBorderColor: 'border',
                foreground: 'fg',
                focusedBorderColor: 'focus',
                default: {
                    startBackground: 'accent',
                    endBackground: 'accent',
                    startBorderColor: 'accent',
                    endBorderColor: 'accent',
                    foreground: 'accentFg',
                    focusColor: 'focus',
                    focusedBorderColor: 'focus',
                },
            },
            CheckBox: { 'background': 'bgAlt' },
            ComboBox: { background: 'bg', nonEditableBackground: 'bgRaised', ArrowButton: { background: 'bgRaised', nonEditableBackground: 'bgRaised' } },
            ComboPopup: { border: 'border' },
            Component: {
                borderColor: 'border',
                focusColor: 'focus',
                focusedBorderColor: 'focus',
                errorFocusColor: 'danger',
                inactiveErrorFocusColor: 'danger',
                warningFocusColor: 'warning',
                inactiveWarningFocusColor: 'warning',
                iconColor: 'fgMuted',
                hoverIconColor: 'fg',
            },
            DefaultTabs: { background: 'bgAlt', underlineColor: 'accent', inactiveUnderlineColor: 'border', hoverBackground: 'hover', borderColor: 'border' },
            DragAndDrop: { areaBackground: 'selectionInactive', areaBorderColor: 'accent' },
            Editor: { background: 'bg', foreground: 'fg', shortcutForeground: 'accentText', SearchField: { background: 'bg' } },
            EditorPane: { background: 'bg', inactiveBackground: 'bgAlt' },
            EditorTabs: {
                background: 'bgAlt',
                underlinedTabBackground: 'bg',
                underlinedTabForeground: 'fg',
                underlineColor: 'accent',
                inactiveUnderlineColor: 'border',
                hoverBackground: 'hover',
                inactiveColoredFileBackground: 'bgAlt',
                borderColor: 'border',
            },
            FileColor: { Blue: mix(ui.info, ui.bgAlt, 0.18), Green: mix(ui.success, ui.bgAlt, 0.18), Orange: mix(ui.warning, ui.bgAlt, 0.18), Rose: mix(ui.danger, ui.bgAlt, 0.18), Violet: mix(syntax.keyword, ui.bgAlt, 0.18), Yellow: mix(ui.warning, ui.bgAlt, 0.12) },
            Label: { foreground: 'fg', disabledForeground: 'fgSubtle', infoForeground: 'fgMuted', errorForeground: 'danger', successForeground: 'success' },
            Link: { activeForeground: 'accentText', hoverForeground: 'accentText', pressedForeground: 'accentText', visitedForeground: 'accentText' },
            List: { background: 'bgAlt', hoverBackground: 'hover', selectionBackground: 'selection', selectionInactiveBackground: 'selectionInactive', selectionForeground: 'fg' },
            MainToolbar: {
                background: 'bgChrome',
                foreground: 'fg',
                inactiveBackground: 'bgChrome',
                Icon: { hoverBackground: 'hover', pressedBackground: 'selection' },
                Dropdown: { hoverBackground: 'hover', pressedBackground: 'selection' },
            },
            MainWindow: { Tab: { background: 'bgChrome', foreground: 'fgMuted', selectedBackground: 'bg', selectedForeground: 'fg', hoverBackground: 'hover', separatorColor: 'border' } },
            Menu: { background: 'bgRaised', foreground: 'fg', selectionBackground: 'selection', borderColor: 'border', separatorColor: 'border' },
            MenuBar: { background: 'bgChrome', borderColor: 'border' },
            MenuItem: { background: 'bgRaised', selectionBackground: 'selection', acceleratorForeground: 'fgMuted' },
            Notification: { background: 'bgRaised', borderColor: 'border', errorBackground: 'bgRaised', errorBorderColor: 'danger', ToolWindow: { informativeBackground: 'bgRaised', errorBackground: 'bgRaised', warningBackground: 'bgRaised' } },
            Panel: { background: 'bgAlt' },
            Popup: { background: 'bgRaised', borderColor: 'border', inactiveBorderColor: 'border', Header: { activeBackground: 'bgRaised', inactiveBackground: 'bgRaised' }, separatorColor: 'border' },
            PopupMenu: { background: 'bgRaised', selectionBackground: 'selection' },
            ProgressBar: { progressColor: 'accent', indeterminateStartColor: 'accent', indeterminateEndColor: 'accentSecondary', trackColor: 'border', passedColor: 'success', failedColor: 'danger' },
            ScrollBar: {
                Mac: { thumbColor: mix(ui.fgMuted, ui.bg, 0.3), hoverThumbColor: mix(ui.fgMuted, ui.bg, 0.45) },
                thumbColor: mix(ui.fgMuted, ui.bg, 0.3),
                hoverThumbColor: mix(ui.fgMuted, ui.bg, 0.45),
                trackColor: 'bg',
            },
            SearchEverywhere: { Tab: { selectedBackground: 'selection' }, SearchField: { background: 'bgRaised' }, List: { separatorForeground: 'fgMuted' } },
            Separator: { separatorColor: 'border' },
            SidePanel: { background: 'bgAlt' },
            StatusBar: { background: 'bgChrome', borderColor: 'border', Widget: { hoverBackground: 'hover', pressedBackground: 'selection' } },
            TabbedPane: { underlineColor: 'accent', focusColor: 'hover', hoverColor: 'hover', contentAreaColor: 'border' },
            Table: { background: 'bg', stripeColor: 'bgAlt', selectionBackground: 'selection', selectionInactiveBackground: 'selectionInactive', gridColor: 'border' },
            TextArea: { background: 'bg', selectionBackground: 'selection' },
            TextField: { background: 'bg', selectionBackground: 'selection' },
            ToggleButton: { onBackground: 'accent', onForeground: 'accentFg', offBackground: 'bgRaised', offForeground: 'fgMuted', buttonColor: 'fg' },
            ToolTip: { background: 'bgRaised', foreground: 'fg', borderColor: 'border', infoForeground: 'fgMuted' },
            ToolWindow: {
                background: 'bgAlt',
                Header: { background: 'bgAlt', inactiveBackground: 'bgAlt', borderColor: 'border' },
                HeaderTab: { selectedInactiveBackground: 'selectionInactive', hoverBackground: 'hover', underlineColor: 'accent' },
                Button: { hoverBackground: 'hover', selectedBackground: 'selection' },
                Stripe: { background: 'bgChrome', borderColor: 'border' },
            },
            Tree: { background: 'bgAlt', hoverBackground: 'hover', selectionBackground: 'selection', selectionInactiveBackground: 'selectionInactive', rowHeight: 24 },
            ValidationTooltip: { errorBackground: 'bgRaised', errorBorderColor: 'danger', warningBackground: 'bgRaised', warningBorderColor: 'warning' },
            VersionControl: { GitLog: { localBranchIconColor: 'success', remoteBranchIconColor: 'accent', tagIconColor: 'warning', headIconColor: 'warning' } },
            WelcomeScreen: { background: 'bgAlt', Projects: { background: 'bgAlt', selectionBackground: 'selection' }, SidePanel: { background: 'bgChrome' } },
        },
    };
}

// Attribute keys of the editor colour scheme, grouped by the palette role they take.
const FONT = { plain: 0, bold: 1, italic: 2 };
const EFFECT = { underline: 1, wave: 2, strike: 3, bold: 4, dotted: 5 };

export function schemeAttributes(v) {
    const { syntax: s, ui, diff, ansi } = v.palette;
    const fg = (foreground, extra = {}) => ({ FOREGROUND: foreground, ...extra });
    const italic = { FONT_TYPE: FONT.italic };
    const bold = { FONT_TYPE: FONT.bold };
    const effect = (color, type) => ({ EFFECT_COLOR: color, EFFECT_TYPE: type, ERROR_STRIPE_COLOR: color });
    return {
        TEXT: { FOREGROUND: ui.fg, BACKGROUND: ui.bg },
        DEFAULT_KEYWORD: fg(s.keyword),
        DEFAULT_IDENTIFIER: fg(s.variable),
        DEFAULT_STRING: fg(s.string),
        DEFAULT_VALID_STRING_ESCAPE: fg(s.escape),
        DEFAULT_INVALID_STRING_ESCAPE: fg(s.error, effect(s.error, EFFECT.wave)),
        DEFAULT_NUMBER: fg(s.number),
        DEFAULT_CONSTANT: fg(s.constant),
        DEFAULT_LINE_COMMENT: fg(s.comment, italic),
        DEFAULT_BLOCK_COMMENT: fg(s.comment, italic),
        DEFAULT_DOC_COMMENT: fg(s.comment, italic),
        DEFAULT_DOC_COMMENT_TAG: fg(s.keyword, italic),
        DEFAULT_DOC_COMMENT_TAG_VALUE: fg(s.parameter, italic),
        DEFAULT_DOC_MARKUP: fg(s.comment),
        DEFAULT_FUNCTION_DECLARATION: fg(s.function),
        DEFAULT_FUNCTION_CALL: fg(s.function),
        DEFAULT_INSTANCE_METHOD: fg(s.function),
        DEFAULT_STATIC_METHOD: fg(s.function, italic),
        DEFAULT_CLASS_NAME: fg(s.type),
        DEFAULT_CLASS_REFERENCE: fg(s.type),
        DEFAULT_INTERFACE_NAME: fg(s.type, italic),
        DEFAULT_PARAMETER: fg(s.parameter, italic),
        DEFAULT_LOCAL_VARIABLE: fg(s.variable),
        DEFAULT_REASSIGNED_LOCAL_VARIABLE: fg(s.variable, effect(ui.fgSubtle, EFFECT.underline)),
        DEFAULT_GLOBAL_VARIABLE: fg(s.constant),
        DEFAULT_INSTANCE_FIELD: fg(s.property),
        DEFAULT_STATIC_FIELD: fg(s.constant, italic),
        DEFAULT_OPERATION_SIGN: fg(s.operator),
        DEFAULT_BRACES: fg(s.punctuation),
        DEFAULT_BRACKETS: fg(s.punctuation),
        DEFAULT_PARENTHS: fg(s.punctuation),
        DEFAULT_COMMA: fg(s.punctuation),
        DEFAULT_DOT: fg(s.punctuation),
        DEFAULT_SEMICOLON: fg(s.punctuation),
        DEFAULT_METADATA: fg(s.decorator),
        DEFAULT_LABEL: fg(s.keyword),
        DEFAULT_PREDEFINED_SYMBOL: fg(s.keyword, italic),
        DEFAULT_TAG: fg(s.tag),
        DEFAULT_ATTRIBUTE: fg(s.attribute, italic),
        DEFAULT_ENTITY: fg(s.escape),
        DEFAULT_HIGHLIGHTED_REFERENCE: fg(s.string, bold),
        ERRORS_ATTRIBUTES: effect(s.error, EFFECT.wave),
        WARNING_ATTRIBUTES: effect(s.warning, EFFECT.wave),
        INFO_ATTRIBUTES: effect(s.info, EFFECT.wave),
        WEAK_WARNING_ATTRIBUTES: effect(s.hint, EFFECT.wave),
        WRONG_REFERENCES_ATTRIBUTES: fg(s.error),
        DEPRECATED_ATTRIBUTES: effect(ui.fgMuted, EFFECT.strike),
        MARKED_FOR_REMOVAL_ATTRIBUTES: effect(s.error, EFFECT.strike),
        NOT_USED_ELEMENT_ATTRIBUTES: fg(s.comment),
        TYPO: effect(s.hint, EFFECT.dotted),
        HYPERLINK_ATTRIBUTES: fg(s.link, effect(s.link, EFFECT.underline)),
        FOLLOWED_HYPERLINK_ATTRIBUTES: fg(s.link, effect(s.link, EFFECT.underline)),
        TODO_DEFAULT_ATTRIBUTES: fg(s.warning, { FONT_TYPE: 3 }),
        SEARCH_RESULT_ATTRIBUTES: { BACKGROUND: ui.findMatchHighlight, ERROR_STRIPE_COLOR: ui.warning },
        WRITE_SEARCH_RESULT_ATTRIBUTES: { BACKGROUND: ui.findMatch, ERROR_STRIPE_COLOR: ui.warning },
        TEXT_SEARCH_RESULT_ATTRIBUTES: { BACKGROUND: ui.findMatch, ERROR_STRIPE_COLOR: ui.warning },
        IDENTIFIER_UNDER_CARET_ATTRIBUTES: { BACKGROUND: ui.wordHighlight, ERROR_STRIPE_COLOR: ui.fgMuted },
        WRITE_IDENTIFIER_UNDER_CARET_ATTRIBUTES: { BACKGROUND: ui.selectionInactive, ERROR_STRIPE_COLOR: ui.accent },
        MATCHED_BRACE_ATTRIBUTES: { BACKGROUND: ui.selectionInactive, FONT_TYPE: FONT.bold },
        UNMATCHED_BRACE_ATTRIBUTES: { BACKGROUND: diff.removedBg },
        INLAY_DEFAULT: { FOREGROUND: s.comment, BACKGROUND: ui.lineHighlight },
        INLINE_PARAMETER_HINT: { FOREGROUND: s.comment, BACKGROUND: ui.lineHighlight },
        DIFF_INSERTED: { BACKGROUND: diff.addedBg, ERROR_STRIPE_COLOR: diff.added },
        DIFF_DELETED: { BACKGROUND: diff.removedBg, ERROR_STRIPE_COLOR: diff.removed },
        DIFF_MODIFIED: { BACKGROUND: diff.changedBg, ERROR_STRIPE_COLOR: diff.changed },
        DIFF_CONFLICT: { BACKGROUND: mix(ui.warning, ui.bg, 0.16), ERROR_STRIPE_COLOR: ui.warning },
        CONSOLE_NORMAL_OUTPUT: fg(ui.fg),
        CONSOLE_ERROR_OUTPUT: fg(ansi.red),
        CONSOLE_USER_INPUT: fg(ansi.green, italic),
        CONSOLE_SYSTEM_OUTPUT: fg(ui.fgMuted),
        CONSOLE_BLACK_OUTPUT: fg(ansi.black),
        CONSOLE_RED_OUTPUT: fg(ansi.red),
        CONSOLE_GREEN_OUTPUT: fg(ansi.green),
        CONSOLE_YELLOW_OUTPUT: fg(ansi.yellow),
        CONSOLE_BLUE_OUTPUT: fg(ansi.blue),
        CONSOLE_MAGENTA_OUTPUT: fg(ansi.magenta),
        CONSOLE_CYAN_OUTPUT: fg(ansi.cyan),
        CONSOLE_GRAY_OUTPUT: fg(ansi.white),
        CONSOLE_DARKGRAY_OUTPUT: fg(ansi.brightBlack),
        CONSOLE_RED_BRIGHT_OUTPUT: fg(ansi.brightRed),
        CONSOLE_GREEN_BRIGHT_OUTPUT: fg(ansi.brightGreen),
        CONSOLE_YELLOW_BRIGHT_OUTPUT: fg(ansi.brightYellow),
        CONSOLE_BLUE_BRIGHT_OUTPUT: fg(ansi.brightBlue),
        CONSOLE_MAGENTA_BRIGHT_OUTPUT: fg(ansi.brightMagenta),
        CONSOLE_CYAN_BRIGHT_OUTPUT: fg(ansi.brightCyan),
        CONSOLE_WHITE_OUTPUT: fg(ansi.brightWhite),
        LOG_ERROR_OUTPUT: fg(ansi.red),
        LOG_WARNING_OUTPUT: fg(ansi.yellow),
        LOG_INFO_OUTPUT: fg(ui.fg),
        LOG_DEBUG_OUTPUT: fg(ui.fgMuted),
        LOG_VERBOSE_OUTPUT: fg(ui.fgSubtle),
    };
}

export function schemeColors(v) {
    const { ui, diff } = v.palette;
    return {
        CARET_COLOR: ui.cursor,
        CARET_ROW_COLOR: ui.lineHighlight,
        SELECTION_BACKGROUND: ui.selection,
        LINE_NUMBERS_COLOR: ui.fgSubtle,
        LINE_NUMBER_ON_CARET_ROW_COLOR: ui.fg,
        GUTTER_BACKGROUND: ui.bg,
        INDENT_GUIDE: ui.indentGuide,
        SELECTED_INDENT_GUIDE: ui.indentGuideActive,
        VISUAL_INDENT_GUIDE: ui.indentGuide,
        RIGHT_MARGIN_COLOR: ui.indentGuide,
        WHITESPACES: ui.indentGuide,
        METHOD_SEPARATORS_COLOR: ui.border,
        TEARLINE_COLOR: ui.border,
        SELECTED_TEARLINE_COLOR: ui.accent,
        CONSOLE_BACKGROUND_KEY: ui.bg,
        DOCUMENTATION_COLOR: ui.bgRaised,
        LOOKUP_COLOR: ui.bgRaised,
        INFORMATION_HINT: ui.bgRaised,
        QUESTION_HINT: ui.bgRaised,
        ERROR_HINT: diff.removedBg,
        NOTIFICATION_BACKGROUND: ui.bgRaised,
        ADDED_LINES_COLOR: diff.added,
        MODIFIED_LINES_COLOR: diff.changed,
        DELETED_LINES_COLOR: diff.removed,
        WHITESPACES_MODIFIED_LINES_COLOR: diff.changed,
        IGNORED_ADDED_LINES_BORDER_COLOR: diff.added,
        IGNORED_MODIFIED_LINES_BORDER_COLOR: diff.changed,
        IGNORED_DELETED_LINES_BORDER_COLOR: diff.removed,
        FILESTATUS_ADDED: diff.added,
        FILESTATUS_MODIFIED: diff.changed,
        FILESTATUS_DELETED: diff.removed,
        FILESTATUS_UNKNOWN: v.palette.syntax.string,
        FILESTATUS_IDEA_FILESTATUS_IGNORED: ui.fgSubtle,
        FILESTATUS_MERGED: v.palette.syntax.keyword,
        ScrollBar_thumbColor: mix(ui.fgMuted, ui.bg, 0.3),
    };
}

export function scheme(v) {
    const lines = [
        `<scheme name="${esc(v.name)}" version="142" parent_scheme="${v.mode === 'dark' ? 'Darcula' : 'Default'}">`,
        '  <metaInfo>',
        '    <property name="created">2026-11-28T00:00:00</property>',
        '    <property name="ide">idea</property>',
        '    <property name="originalScheme">' + esc(v.name) + '</property>',
        '  </metaInfo>',
        '  <colors>',
    ];
    for (const [name, value] of Object.entries(schemeColors(v))) lines.push(`    <option name="${name}" value="${hex(value)}" />`);
    lines.push('  </colors>', '  <attributes>');
    for (const [name, values] of Object.entries(schemeAttributes(v))) {
        lines.push(`    <option name="${name}">`, '      <value>');
        for (const [k, val] of Object.entries(values)) {
            lines.push(`        <option name="${k}" value="${typeof val === 'number' ? val : hex(val)}" />`);
        }
        lines.push('      </value>', '    </option>');
    }
    lines.push('  </attributes>', '</scheme>');
    return `${lines.join('\n')}\n`;
}

export function pluginXml(variants) {
    const providers = variants
        .map((v) => `    <themeProvider id="dev.luminare.${v.id}" path="/themes/${v.id}.theme.json" />`)
        .join('\n');
    return `<idea-plugin>
  <id>dev.luminare.lumen-themes</id>
  <name>Lumen Themes</name>
  <vendor url="https://luminare.tech">Luminare Development</vendor>
  <description><![CDATA[
    <p>Lumen light and dark themes for JetBrains IDEs, generated from the Lumen design tokens:
    a UI theme and a matching editor colour scheme for each of Luminare, Graphite, Aurora and
    High Contrast.</p>
    <p>Every syntax colour is checked for at least 4.5:1 contrast against the editor background
    (comments at least 3:1). The console uses the same 16 ANSI colours as the Lumen terminal
    themes.</p>
    <p>Open source (MIT): <a href="https://github.com/luminare-dev/lumen-editor-themes">luminare-dev/lumen-editor-themes</a>.</p>
  ]]></description>
  <depends>com.intellij.modules.platform</depends>
  <extensions defaultExtensionNs="com.intellij">
${providers}
  </extensions>
</idea-plugin>
`;
}

const BUILD = `// Built by CI (.github/workflows/themes.yml): gradle buildPlugin -> build/distributions/*.zip.
// Generated by scripts/build.mjs; edit generator/targets/jetbrains.mjs instead.
plugins {
    id("org.jetbrains.intellij.platform") version "${GRADLE_PLUGIN}"
}

group = "dev.luminare"
version = rootDir.resolve("../../version.txt").readText().trim()

repositories {
    mavenCentral()
    intellijPlatform {
        defaultRepositories()
    }
}

dependencies {
    intellijPlatform {
        intellijIdea("${PLATFORM}")
    }
}

intellijPlatform {
    buildSearchableOptions = false
    instrumentCode = false
    pluginConfiguration {
        ideaVersion {
            sinceBuild = "${SINCE_BUILD}"
            untilBuild = provider { null }
        }
    }
}
`;

const SETTINGS = `// Generated by scripts/build.mjs.
rootProject.name = "lumen-themes"

pluginManagement {
    repositories {
        gradlePluginPortal()
        mavenCentral()
    }
}
`;

const PROPERTIES = `# Generated by scripts/build.mjs.
org.gradle.jvmargs=-Xmx2g
org.gradle.configuration-cache=true
kotlin.stdlib.default.dependency=false
`;

/** The plugin icon: the studio mark centred on a 40x40 canvas (plugin icon guidelines). */
function pluginIcon(svg) {
    const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 960 960"><g transform="translate(69.47 0)">${inner}</g></svg>\n`;
}

export function build(variants, ctx) {
    const files = {};
    const res = 'dist/jetbrains/src/main/resources';
    for (const v of variants) {
        files[`${res}/themes/${v.id}.theme.json`] = ctx.json(uiTheme(v));
        files[`${res}/themes/${v.id}.xml`] = ctx.text(scheme(v));
    }
    files[`${res}/META-INF/plugin.xml`] = ctx.text(pluginXml(variants));
    files[`${res}/META-INF/pluginIcon.svg`] = ctx.text(pluginIcon(ctx.raw('docs/brand/luminare-mark-brand-deep.svg').toString()));
    files[`${res}/META-INF/pluginIcon_dark.svg`] = ctx.text(pluginIcon(ctx.raw('docs/brand/luminare-mark.svg').toString()));
    files['dist/jetbrains/build.gradle.kts'] = ctx.text(BUILD);
    files['dist/jetbrains/settings.gradle.kts'] = ctx.text(SETTINGS);
    files['dist/jetbrains/gradle.properties'] = ctx.text(PROPERTIES);
    for (const v of variants) files[`dist/jetbrains/schemes/${v.id}.icls`] = ctx.text(scheme(v));
    return files;
}
