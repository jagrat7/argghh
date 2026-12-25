# argghh verification map

What a user can do with argghh, and how to prove each part works. Read this index, then use the matching file as the recipe. The harness and its commands are described in [the verification skill](../../.agents/skills/verify-argghh/SKILL.md).

## Baseline preconditions

- `scripts/verify/argghh-verify build` succeeded, and `scripts/verify/argghh-verify doctor` prints no `False` or `missing`.
- `YAY` points at the reference yay when the installed one is a different version.
- The pacman databases exist (`pacman -Sl core` lists packages).

## Driving conventions

- `verify` below means `scripts/verify/argghh-verify`.
- Installs are only driven through `verify install`, `verify menus` or `scripts/verify/container-test`, never on the host.
- Cases run in parallel in their own temporary home folders, so they don't affect each other or your settings.

## Proof and skip reporting

- Evidence is in `build/verify/`, with the command, output and exit status of both programs.
- Quote the recorded commands for an install, and the `pacman` query for the container.
- Name any entry point you didn't drive, and the precondition that was missing.

## Features

- [Search](./search.md) covers `-Ss` and the number menu.
- [Package details](./package-info.md) covers `-Si` and `-Ps`.
- [Installed packages](./installed.md) covers `-Q`, `-Ql`, `-Qo` and `-Sl`.
- [Upgrades](./upgrades.md) covers `-Qu`, `-Syu` and development packages.
- [Install and build](./install.md) covers `-S`, `-B`, the review menus and `-R`.
- [Build files](./build-files.md) covers `-G` and `-Gp`.
- [Cleaning](./cleaning.md) covers `-Sc` and `-Yc`.
- [Lua configuration](./lua.md) covers `init.lua` settings and hooks.
