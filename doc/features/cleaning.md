# Cleaning

Cleaning removes cached packages and build folders, and dependencies nothing needs any more.

## Sub-features

- `clean-cache` empties pacman's cache, then the AUR build folders.
- `clean-orphans` removes unneeded dependencies.

## How to get to it (user POV)

- `argh -Sc`, or `-Scc` for everything. `--aur` skips pacman's cache.
- `argh -Yc`, or `-Ycc` to ignore optional dependencies.

## Driving it with argghh-verify

Preconditions: the baseline, and podman for the container.

- **Compare orphans.** Run `verify install orphans`. The recorded `-Rsu` targets match yay's.
- **Clean for real.** Run `scripts/verify/container-test`. The checks under `removal and cleaning` start with `ok`.

## Gotchas

- Both commands delete files. Never drive them on the host.
- Folders starting with a dot, such as `.index`, are kept.
