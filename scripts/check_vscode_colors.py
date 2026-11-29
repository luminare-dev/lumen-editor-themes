#!/usr/bin/env python3
"""Check that every workbench colour id in the VS Code themes exists in VS Code itself.

VS Code publishes no standalone schema file for colour themes; the ids are registered in its
source with registerColor('id', ...), and built-in extensions list theirs in package.json. CI
checks out the pinned release's src/vs and extensions/git (sparse, see
.github/workflows/themes.yml) and passes src/vs here:

  python3 scripts/check_vscode_colors.py --src vscode/src/vs   (reads vscode/extensions/ too)

Python standard library only. Exit 1 lists unknown ids (a typo, or an id VS Code removed).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTER = re.compile(r"registerColor\(\s*['\"]([A-Za-z0-9.]+)['\"]")
# The terminal's ANSI ids are keys of a map that a loop registers.
ANSI_KEY = re.compile(r"['\"](terminal\.ansi[A-Za-z]+)['\"]")


def known_ids(src: Path) -> set[str]:
    ids: set[str] = set()
    # Built-in extensions (git: gitDecoration.*) contribute colours in their package.json.
    extensions = src.parent.parent / "extensions"
    for manifest in extensions.glob("*/package.json") if extensions.is_dir() else []:
        data = json.loads(manifest.read_text(encoding="utf-8"))
        ids.update(c["id"] for c in data.get("contributes", {}).get("colors", []))
    for path in src.rglob("*.ts"):
        text = path.read_text(encoding="utf-8", errors="replace")
        ids.update(REGISTER.findall(text))
        ids.update(ANSI_KEY.findall(text))
    return ids


def theme_ids() -> dict[str, set[str]]:
    pkg = json.loads((ROOT / "dist/vscode/package.json").read_text(encoding="utf-8"))
    out = {}
    for t in pkg["contributes"]["themes"]:
        theme = json.loads((ROOT / "dist/vscode" / t["path"]).read_text(encoding="utf-8"))
        out[t["id"]] = set(theme["colors"])
    return out


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    p.add_argument("--src", type=Path, required=True, help="VS Code's src/vs folder")
    args = p.parse_args(argv)
    known = known_ids(args.src)
    if len(known) < 500:
        print(f"error: only {len(known)} colour ids found under {args.src}; wrong folder?")
        return 1
    bad = 0
    for theme_id, ids in theme_ids().items():
        for unknown in sorted(ids - known):
            print(f"error: {theme_id}: unknown colour id {unknown!r}")
            bad += 1
    print(f"{bad} unknown id(s); {len(known)} ids registered in VS Code")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
