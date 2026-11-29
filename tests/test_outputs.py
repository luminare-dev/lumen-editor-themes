"""Checks the committed, generated themes in dist/, colors/ and lua/ (Python standard library only).

Every format is parsed with a real parser (json, tomllib, plistlib, xml.etree) and checked for the
keys its app reads. The contrast rules are measured again here, independently of the generator:
every VS Code token colour against the editor background, every terminal ANSI colour against the
terminal background. The parity check (committed files == generator output) runs when Node is on
the PATH (CI: themes.yml).
"""

from __future__ import annotations

import json
import plistlib
import re
import shutil
import subprocess
import tomllib
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
PRESETS = ["luminare", "graphite", "aurora", "contrast"]
MODES = ["dark", "light"]
IDS = [f"lumen-{p}-{m}" for p in PRESETS for m in MODES]
HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
HEXA = re.compile(r"^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$")
ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"]
# Background-like by convention (palette.mjs ANSI_EXEMPT) and dim (3:1) ANSI slots per mode.
EXEMPT = {"dark": {0}, "light": {15}}
DIM = {"dark": {8}, "light": {7}}


def luminance(hex_: str) -> float:
    def ch(v: int) -> float:
        s = v / 255
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    n = int(hex_[1:7], 16)
    return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255)


def contrast(a: str, b: str) -> float:
    la, lb = luminance(a), luminance(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def load(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def mode_of(theme_id: str) -> str:
    return theme_id.rsplit("-", 1)[1]


class ContrastFormulaTest(unittest.TestCase):
    def test_known_ratios(self):
        self.assertAlmostEqual(contrast("#000000", "#FFFFFF"), 21.0, places=2)
        self.assertAlmostEqual(contrast("#777777", "#FFFFFF"), 4.48, places=2)


class VSCodeTest(unittest.TestCase):
    pkg = load("dist/vscode/package.json")

    def test_manifest(self):
        for key in ("name", "displayName", "version", "publisher", "engines", "contributes", "repository", "license"):
            self.assertIn(key, self.pkg)
        self.assertEqual(self.pkg["version"], (ROOT / "version.txt").read_text().strip())
        self.assertEqual(self.pkg["categories"], ["Themes"])
        self.assertTrue((DIST / "vscode" / "LICENSE").is_file())
        self.assertTrue((DIST / "vscode" / "icon.png").read_bytes().startswith(b"\x89PNG"))
        themes = self.pkg["contributes"]["themes"]
        self.assertEqual([t["id"] for t in themes], IDS)
        for t in themes:
            self.assertIn(t["uiTheme"], ("vs", "vs-dark", "hc-black", "hc-light"))
            self.assertEqual(t["uiTheme"] in ("vs", "hc-light"), mode_of(t["id"]) == "light")
            self.assertTrue((DIST / "vscode" / t["path"]).is_file(), t["path"])

    def test_themes(self):
        for t in self.pkg["contributes"]["themes"]:
            theme = load(f"dist/vscode/{t['path'][2:]}")
            self.assertEqual(theme["name"], t["label"])
            colors = theme["colors"]
            for key, value in colors.items():
                self.assertRegex(key, r"^[a-zA-Z]+(\.[a-zA-Z0-9]+)*$")
                self.assertRegex(value, HEXA, key)
            for i in range(8):
                self.assertIn(f"terminal.ansi{ANSI[i].capitalize()}", colors)
                self.assertIn(f"terminal.ansiBright{ANSI[i].capitalize()}", colors)
            bg = colors["editor.background"]
            line = colors["editor.lineHighlightBackground"]
            for rule in theme["tokenColors"]:
                self.assertIsInstance(rule["scope"], list)
                fg = rule["settings"].get("foreground")
                if not fg:
                    continue
                self.assertRegex(fg, HEX)
                need = 3.0 if rule["name"] in ("Comments", "Quotes") else 4.5
                for back in (bg, line):
                    self.assertGreaterEqual(contrast(fg, back), need, f"{t['id']} {rule['name']} {fg} on {back}")
            for name, spec in theme["semanticTokenColors"].items():
                fg = spec if isinstance(spec, str) else spec.get("foreground")
                if fg:
                    need = 3.0 if name == "comment" else 4.5
                    self.assertGreaterEqual(contrast(fg, bg), need, f"{t['id']} semantic {name}")
            self.assertGreaterEqual(contrast(colors["editor.foreground"], bg), 4.5)


class JetBrainsTest(unittest.TestCase):
    res = DIST / "jetbrains" / "src" / "main" / "resources"

    def test_plugin_xml(self):
        root = ET.parse(self.res / "META-INF" / "plugin.xml").getroot()
        self.assertEqual(root.tag, "idea-plugin")
        self.assertEqual(root.findtext("id"), "dev.luminare.lumen-themes")
        self.assertIn("com.intellij.modules.platform", [d.text for d in root.findall("depends")])
        providers = root.findall("./extensions/themeProvider")
        self.assertEqual(len(providers), len(IDS))
        for p in providers:
            self.assertTrue((self.res / p.get("path").lstrip("/")).is_file(), p.get("path"))
        self.assertGreater(len(root.findtext("description").strip()), 40)
        for icon in ("pluginIcon.svg", "pluginIcon_dark.svg"):
            svg = ET.parse(self.res / "META-INF" / icon).getroot()
            self.assertEqual((svg.get("width"), svg.get("height")), ("40", "40"))

    def test_theme_json(self):
        for theme_id in IDS:
            theme = json.loads((self.res / "themes" / f"{theme_id}.theme.json").read_text())
            self.assertEqual(theme["dark"], mode_of(theme_id) == "dark")
            for key in ("name", "author", "editorScheme", "colors", "ui"):
                self.assertIn(key, theme)
            self.assertTrue((self.res / theme["editorScheme"].lstrip("/")).is_file())
            named = theme["colors"]
            for value in named.values():
                self.assertRegex(value, HEX)

            def walk(node, path):
                for k, v in node.items():
                    if isinstance(v, dict):
                        walk(v, f"{path}.{k}")
                    elif isinstance(v, str):
                        self.assertTrue(HEX.match(v) or v in named, f"{theme_id} {path}.{k}: {v!r} is no colour")

            walk(theme["ui"], "ui")

    def test_editor_schemes(self):
        for theme_id in IDS:
            for path in (self.res / "themes" / f"{theme_id}.xml", DIST / "jetbrains" / "schemes" / f"{theme_id}.icls"):
                root = ET.parse(path).getroot()
                self.assertEqual(root.tag, "scheme")
                self.assertEqual(root.get("parent_scheme"), "Darcula" if mode_of(theme_id) == "dark" else "Default")
                for opt in root.findall("./colors/option"):
                    self.assertRegex(opt.get("value"), r"^[0-9a-f]{6}$", opt.get("name"))
                attrs = {o.get("name"): {v.get("name"): v.get("value") for v in o.findall("./value/option")}
                         for o in root.findall("./attributes/option")}
                bg = "#" + attrs["TEXT"]["BACKGROUND"]
                for key in ("DEFAULT_KEYWORD", "DEFAULT_STRING", "DEFAULT_NUMBER", "DEFAULT_FUNCTION_DECLARATION",
                            "DEFAULT_CLASS_NAME", "DEFAULT_CONSTANT", "DEFAULT_LINE_COMMENT"):
                    need = 3.0 if "COMMENT" in key else 4.5
                    self.assertGreaterEqual(contrast("#" + attrs[key]["FOREGROUND"], bg), need, f"{theme_id} {key}")
                for key in ("DIFF_INSERTED", "DIFF_DELETED", "DIFF_MODIFIED", "CONSOLE_RED_OUTPUT", "CONSOLE_WHITE_OUTPUT"):
                    self.assertIn(key, attrs)

    def test_gradle_build(self):
        build = (DIST / "jetbrains" / "build.gradle.kts").read_text()
        self.assertRegex(build, r'id\("org\.jetbrains\.intellij\.platform"\) version "\d+\.\d+\.\d+"')
        self.assertIn('sinceBuild = "', build)


class TerminalTest(unittest.TestCase):
    def check_ansi(self, theme_id: str, colors: list[str], bg: str, fg: str):
        self.assertEqual(len(colors), 16)
        mode = mode_of(theme_id)
        for i, c in enumerate(colors):
            self.assertRegex(c, HEX)
            if i in EXEMPT[mode]:
                continue
            need = 3.0 if i in DIM[mode] else 4.5
            self.assertGreaterEqual(contrast(c, bg), need, f"{theme_id} ANSI {i}")
        self.assertGreaterEqual(contrast(fg, bg), 4.5)

    def test_windows_terminal(self):
        wt_names = ["black", "red", "green", "yellow", "blue", "purple", "cyan", "white"]
        names = wt_names + [f"bright{n.capitalize()}" for n in wt_names]
        combined = load("dist/windows-terminal/lumen-schemes.json")["schemes"]
        self.assertEqual(len(combined), len(IDS))
        for theme_id, scheme in zip(IDS, combined):
            self.assertEqual(load(f"dist/windows-terminal/{theme_id}.json"), scheme)
            for key in ("name", "background", "foreground", "cursorColor", "selectionBackground", *names):
                self.assertIn(key, scheme)
            self.check_ansi(theme_id, [scheme[n] for n in names], scheme["background"], scheme["foreground"])

    def test_iterm2(self):
        for theme_id in IDS:
            with (DIST / "iterm2" / f"{theme_id}.itermcolors").open("rb") as fh:
                data = plistlib.load(fh)

            def hx(entry):
                return "#" + "".join(f"{round(entry[f'{c} Component'] * 255):02X}" for c in ("Red", "Green", "Blue"))

            for key in ("Background Color", "Foreground Color", "Cursor Color", "Selection Color", "Bold Color"):
                self.assertIn(key, data)
            self.check_ansi(theme_id, [hx(data[f"Ansi {i} Color"]) for i in range(16)],
                            hx(data["Background Color"]), hx(data["Foreground Color"]))

    def test_alacritty(self):
        for theme_id in IDS:
            data = tomllib.loads((DIST / "alacritty" / f"{theme_id}.toml").read_text())
            c = data["colors"]
            self.check_ansi(theme_id, [c["normal"][n] for n in ANSI] + [c["bright"][n] for n in ANSI],
                            c["primary"]["background"], c["primary"]["foreground"])

    def test_kitty(self):
        for theme_id in IDS:
            conf = {}
            for line in (DIST / "kitty" / f"{theme_id}.conf").read_text().splitlines():
                if line and not line.startswith("#"):
                    key, value = line.split(None, 1)
                    self.assertNotIn(key, conf, f"{theme_id}: {key} twice")
                    conf[key] = value
            self.check_ansi(theme_id, [conf[f"color{i}"] for i in range(16)], conf["background"], conf["foreground"])

    def test_wezterm(self):
        for theme_id in IDS:
            data = tomllib.loads((DIST / "wezterm" / f"{theme_id}.toml").read_text())
            c = data["colors"]
            self.assertIn("name", data["metadata"])
            self.check_ansi(theme_id, c["ansi"] + c["brights"], c["background"], c["foreground"])

    def test_ghostty(self):
        for theme_id in IDS:
            palette, conf = {}, {}
            for line in (DIST / "ghostty" / theme_id).read_text().splitlines():
                if not line or line.startswith("#"):
                    continue
                key, value = (s.strip() for s in line.split("=", 1))
                if key == "palette":
                    i, color = value.split("=")
                    palette[int(i)] = color
                else:
                    conf[key] = value
            self.assertEqual(sorted(palette), list(range(16)))
            for key in ("background", "foreground", "cursor-color", "selection-background"):
                self.assertIn(key, conf)
            self.check_ansi(theme_id, [palette[i] for i in range(16)], conf["background"], conf["foreground"])


class NeovimTest(unittest.TestCase):
    def test_files(self):
        init = (ROOT / "lua" / "lumen" / "init.lua").read_text()
        self.assertIn("function M.load(name)", init)
        for theme_id in IDS:
            self.assertIn(f'require("lumen").load("{theme_id}")', (ROOT / "colors" / f"{theme_id}.lua").read_text())
            text = (ROOT / "lua" / "lumen" / "themes" / f"{theme_id}.lua").read_text()
            self.assertEqual(text.count("{"), text.count("}"))
            for group in ("Normal = {", '["@keyword"]', '["@lsp.type.function"]', "DiagnosticError", "DiffAdd",
                          "GitSignsAdd", "TelescopeNormal", "CmpItemKindFunction", "NeoTreeNormal"):
                self.assertIn(group, text, f"{theme_id}: {group}")
            self.assertTrue((ROOT / "lua" / "lualine" / "themes" / f"{theme_id}.lua").is_file())

    @unittest.skipUnless(shutil.which("nvim"), "nvim is not on the PATH")
    def test_headless_load(self):
        for theme_id in IDS:
            out = subprocess.run(
                ["nvim", "--headless", "--clean", "-u", "NONE", "--cmd", f"set rtp^={ROOT}",
                 "-c", f"colorscheme {theme_id}",
                 "-c", "lua io.stdout:write(string.format('%06X', vim.api.nvim_get_hl(0, {name='Normal'}).bg))",
                 "-c", "qa!"],
                capture_output=True, text=True, timeout=60)
            self.assertEqual(out.returncode, 0, out.stderr)
            self.assertNotIn("Error", out.stderr)
            pkg = load("dist/vscode/package.json")
            theme = load("dist/vscode/" + next(t["path"][2:] for t in pkg["contributes"]["themes"] if t["id"] == theme_id))
            self.assertEqual("#" + out.stdout.strip()[-6:], theme["colors"]["editor.background"])


class OtherEditorsTest(unittest.TestCase):
    def test_zed(self):
        toml = tomllib.loads((DIST / "zed" / "extension.toml").read_text())
        self.assertEqual(toml["schema_version"], 1)
        self.assertTrue((DIST / "zed" / "LICENSE").is_file())
        family = load("dist/zed/themes/lumen.json")
        self.assertEqual(len(family["themes"]), len(IDS))
        for theme in family["themes"]:
            self.assertIn(theme["appearance"], ("dark", "light"))
            style = theme["style"]
            for key in ("editor.background", "editor.foreground", "terminal.ansi.bright_white", "syntax", "players"):
                self.assertIn(key, style)
            for name, spec in style["syntax"].items():
                need = 3.0 if name in ("comment", "comment.doc", "predictive") else 4.5
                self.assertGreaterEqual(contrast(spec["color"], style["editor.background"]), need, f"{theme['name']} {name}")

    def test_sublime(self):
        for theme_id in IDS:
            data = load(f"dist/sublime-text/{theme_id}.sublime-color-scheme")
            g = data["globals"]
            for key in ("background", "foreground", "caret", "selection", "line_highlight"):
                self.assertRegex(g[key], HEXA)
            for rule in data["rules"]:
                self.assertIsInstance(rule["scope"], str)

    def test_obsidian(self):
        for preset in PRESETS:
            manifest = load(f"dist/obsidian/{preset}/manifest.json")
            for key in ("name", "version", "minAppVersion", "author"):
                self.assertIn(key, manifest)
            css = (DIST / "obsidian" / preset / "theme.css").read_text()
            self.assertIn(".theme-dark {", css)
            self.assertIn(".theme-light {", css)
            self.assertNotRegex(css, r"url\(|@import|https?://(?!github\.com/luminare-dev)")
            for var in ("--background-primary", "--text-normal", "--interactive-accent", "--code-keyword"):
                self.assertEqual(css.count(f"{var}:"), 2, var)


def node_ok() -> bool:
    """Node 22.13 or newer (node:module stripTypeScriptTypes)."""
    if not shutil.which("node"):
        return False
    out = subprocess.run(["node", "-p", "process.versions.node"], capture_output=True, text=True)
    major, minor = (int(x) for x in out.stdout.strip().split(".")[:2])
    return (major, minor) >= (22, 13)


@unittest.skipUnless(node_ok(), "Node 22.13 or newer is not on the PATH")
class ParityTest(unittest.TestCase):
    def test_committed_outputs_match_the_generator(self):
        out = subprocess.run(["node", "scripts/build.mjs", "--check"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)


if __name__ == "__main__":
    unittest.main()
