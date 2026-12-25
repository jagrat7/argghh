# Package details

Package details shows one package like `pacman -Si` does, for repository and AUR packages alike. `-Ps` sums up what is installed.

## Sub-features

- `info-repo` prints repository packages in pacman's exact layout, wrapped to the terminal.
- `info-aur` prints AUR packages with votes, maintainer and dates.
- `info-group` expands a group into its members.
- `stats` prints counts, sizes and AUR warnings.

## How to get to it (user POV)

- `argh -Si <package>`, `argh -Si aur/<package>`, or `-Sii` for more fields.
- `argh -Si` alone describes every installed AUR package.
- `argh -Ps`.

## Driving it with argghh-verify

Preconditions: the baseline.

- **Every repository package.** Run `verify repos`. It prints `ok` and the number of packages compared.
- **AUR packages and groups.** Run `verify read info`. Every case prints `ok`.
- **Narrow terminal.** Run `script -qc "stty cols 60; build/argh -Si pacman" /dev/null`. Long lines wrap under the value column.
- **Statistics.** Run `build/argh -Ps` and `pacman -Q | wc -l`. The totals agree.

## Gotchas

- argghh answers `-Si` itself only in the `en_US`, `C` and `C.UTF-8` locales. In others it runs pacman, which is slower and translated.
- pacman hides the cursor on a terminal. Ignore `ESC[?25l` when comparing.
