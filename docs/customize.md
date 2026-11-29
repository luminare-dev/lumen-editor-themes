# Your own colours

The themes are generated from a Lumen token file, the same `lumen.tokens.json` that the other
Lumen themes import and export (schema: `src/core.ts`, version 1). Only the colour tokens matter
here; `meta.name` names the theme. Missing or invalid values fall back to the Luminare preset and
are listed as warnings.

## From the command line

Node 22.13 or newer, nothing to install:

```bash
git clone https://github.com/luminare-dev/lumen-editor-themes
cd lumen-editor-themes
cp src/presets/luminare.json my.tokens.json   # edit meta.name and color.dark / color.light
node scripts/build.mjs --tokens my.tokens.json --out my-themes
```

`my-themes/` then holds every format for your palette (`lumen-<name>-dark` and `-light`), in the
same layout as this repository: `dist/vscode/`, `dist/jetbrains/`, the terminal folders, `colors/`
and `lua/` for Neovim, and so on. The contrast rules ([palette.md](palette.md)) apply to your
colours too, so code stays readable whatever accent you choose; colours that are too weak are
made lighter or darker, never dropped.

To package your own VS Code extension or JetBrains plugin from that folder, copy
`scripts/package_editors.sh` and `version.txt` next to it, or run the same `vsce package` and
`gradle buildPlugin` commands by hand (Node, Java 21 and network access needed).

## In the browser

A web customizer for every Lumen theme, with one token set driving all of them and downloads per
app, is planned in the customizer hub on [luminare.tech](https://luminare.tech). Until then, the
customizer pages of the other Lumen themes export a token file that works here unchanged.

## Changing the mapping

The mapping itself lives in `generator/palette.mjs` and each format in `generator/targets/`.
After a change, run `node scripts/build.mjs` and the tests, and commit the regenerated files with
the change: CI fails when the committed files do not match the generator.
