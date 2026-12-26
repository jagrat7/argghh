# Speed

An AUR install starts building about twice as soon as with yay. The build itself is the same work. Searches that include the AUR are about twice as fast, and package details and lists are instant.

Median times. The number in brackets is how many times longer the other program took.

| What | Command | argh | yay 13.0.0 | paru 2.2.1 |
|---|---|---|---|---|
| Install from the AUR, until the build starts | `argh install --yes pamac-aur` | **945 ms** | 1.70 s (1.8x) | 1.79 s (1.9x) |
| Check for upgrades | `argh outdated` | **350 ms** | 1.04 s (3.0x) | 678 ms (1.9x) |
| Upgrade, nothing new | `argh update --yes` | **397 ms** | 923 ms (2.3x) | 1.02 s (2.6x) |
| Package details | `argh info firefox` | **1.8 ms** | 332 ms (181x) | 160 ms (88x) |
| Search, with the AUR | `argh search wallpaperengine` | **369 ms** | 687 ms (1.9x) | 527 ms (1.4x) |
| Search and pick | `argh firefox` | **459 ms** | 706 ms (1.5x) | 673 ms (1.5x) |
| Install from the repositories, until pacman starts | `argh install --yes htop` | **22.6 ms** | 182 ms (8.0x) | 144 ms (6.4x) |
| List packages that aren't in a repository | `argh list --foreign` | **3.0 ms** | 155 ms (53x) | 158 ms (53x) |
| List installed packages | `argh list` | **2.0 ms** | 21.6 ms (11x) | 24.9 ms (13x) |
| List a package's files | `argh files bash` | **1.9 ms** | 22.0 ms (11x) | 25.6 ms (13x) |

Measured on 2026-12-24 on an i7-1355U with Linux 7.3.10, programs taking turns, 6 to 30 runs each. The upgrade was timed in an Arch container with three AUR packages. The [raw samples](../bench/2026-12-24.json) are in this repository, and `scripts/verify/argghh-verify bench` repeats the test.

## Why it is faster

- **It keeps an index of each repository database.** yay and paru unpack about 40 MB on every run. argghh does it once per database update, then maps the index into memory. An index is only used for the exact database file it was made from. The first search after an update has to build it, and takes about 0.06 seconds more.
- **It asks the AUR while it reads local files**, not afterwards.
- **It looks up dependencies one level at a time** in a single request, and downloads build files over the same connection meanwhile. yay opens a new connection for every package, once all dependencies are known.
- **It asks the AUR while pacman refreshes its databases**, so an upgrade with nothing to do takes no longer than `pacman -Syu`.

## Limits

Lists and package details are only this fast in English. In other languages argghh runs pacman, which prints translated text.

Without `--yes`, a repository install takes 0.16 seconds to reach the question, because argh asks pacman for the full list first.

Commands that need the AUR wait about a third of a second for its server, which no program can avoid. How much `argh outdated` gains depends on your packages: in a container with three AUR packages it was 1.6x over yay, not 3x.
