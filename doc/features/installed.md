# Installed packages

`argh list`, `files` and `owner` answer from pacman's database of installed packages, and `-Sl` from the repositories. The output is pacman's to the byte.

## Sub-features

- `list-filters` keeps explicit, dependency, foreign, native or unrequired packages.
- `list-files` prints the files of packages.
- `file-owner` finds the package a file, folder or program belongs to.
- `repo-list` prints the packages of a repository and which are installed.

## How to get to it (user POV)

- `argh list` with `--explicit`, `--deps`, `--foreign`, `--native`, `--unrequired` or `--quiet`, or `-Q` with pacman's letters.
- `argh files <package>`, `argh owner <file>`, `argh -Sl <repository>`.

## Driving it

Preconditions: the baseline. No network.

- **Compare with pacman.** Run `scripts/verify/same-as-pacman`. It prints `ok` and `0 different`. `-v` shows for every command whether argh answered (`own`) or pacman did.

## Gotchas

- argh hands everything unusual to pacman before it prints: unknown options, names that aren't installed, a damaged database, unknown settings in `pacman.conf`, and for `-Qo` and `-Sl` other languages than English. If all cases say `pacman`, one of these is true on your machine.
- `argh -Sl` without a repository also downloads the AUR's list. Use `--repo` when you repeat it.
