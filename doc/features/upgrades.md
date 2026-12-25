# Upgrades

Upgrades compares what is installed with the repositories and the AUR, lists what is newer, and installs it.

## Sub-features

- `upgrades-list` prints old and new versions.
- `upgrades-run` refreshes, asks what to skip, and upgrades.
- `upgrades-devel` notices new commits for `-git` packages.
- `upgrades-ignore` respects `IgnorePkg` and `--ignore`.

## How to get to it (user POV)

- `argh` alone, or `argh -Syu`.
- `argh -Qu`, with `-q`, `-a`, `-e`, `-d`, `-m` or `-n` to narrow it.
- `argh -Y --gendb` once, then `--devel`.

## Driving it with argghh-verify

Preconditions: the baseline, and network access.

- **Compare the list.** Run `verify read upgrades`. Every case prints `ok`.
- **Compare the upgrade.** Run `verify install upgrade`. The recorded commands match yay's.
- **Upgrade a real system.** Run `scripts/verify/container-test`. The line `a full system upgrade leaves nothing to do` starts with `ok`.
- **Development packages.** With a `-git` package installed, run `build/argh -Y --gendb`, then `build/argh -Qu --devel`. It lists the package once its repository has a newer commit.

## Gotchas

- `-Qu` exits with 1 when nothing is outdated, like pacman. An empty result is not a failure.
- A machine with nothing to upgrade makes `verify read upgrades` compare empty lists. Check `read.json` for a case that printed something.
