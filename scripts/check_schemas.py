#!/usr/bin/env python3
"""Check the Zed and Windows Terminal themes against the apps' published JSON schemas.

CI downloads the schemas (Zed theme schema v0.2.0, the Windows Terminal settings schema) and runs
a full JSON Schema validation with ajv as well. This script adds what those schemas leave open
and runs with the Python standard library only:

  * Zed: every style key must be a property of the schema's ThemeStyleContent (the schema allows
    unknown keys, so a typo would pass the validator and be ignored by Zed);
  * Windows Terminal: every scheme key must be a property of SchemeList items.

  python3 scripts/check_schemas.py --zed zed-v0.2.0.json --windows-terminal wt-schema.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def check_zed(schema: dict) -> list[str]:
    allowed = set(schema["definitions"]["ThemeStyleContent"]["properties"])
    family = json.loads((ROOT / "dist/zed/themes/lumen.json").read_text(encoding="utf-8"))
    problems = [f"zed: missing {k!r}" for k in schema.get("required", []) if k not in family]
    for theme in family["themes"]:
        for key in theme["style"]:
            if key not in allowed:
                problems.append(f"zed: {theme['name']}: unknown style key {key!r}")
    return problems


def check_wt(schema: dict) -> list[str]:
    item = schema["$defs"]["SchemeList"]["items"]
    allowed = set(item["properties"])
    required = set(item.get("required", []))
    schemes = json.loads((ROOT / "dist/windows-terminal/lumen-schemes.json").read_text(encoding="utf-8"))["schemes"]
    problems = []
    for scheme in schemes:
        problems += [f"windows-terminal: {scheme['name']}: unknown key {k!r}" for k in scheme if k not in allowed]
        problems += [f"windows-terminal: {scheme['name']}: missing {k!r}" for k in required if k not in scheme]
    return problems


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    p.add_argument("--zed", type=Path, required=True)
    p.add_argument("--windows-terminal", type=Path, required=True)
    args = p.parse_args(argv)
    problems = check_zed(json.loads(args.zed.read_text(encoding="utf-8")))
    problems += check_wt(json.loads(args.windows_terminal.read_text(encoding="utf-8")))
    for problem in problems:
        print(f"error: {problem}")
    print(f"{len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
