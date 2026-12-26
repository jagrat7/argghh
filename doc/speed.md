# Speed

An AUR install starts building about twice as soon as with yay. The build itself is the same work. Searches that include the AUR are about twice as fast, and package details and lists are instant.

Median times. The number in brackets is how many times longer the other program took.

| What | Command | argh 0.1.2 | yay 13.1.0 | paru 2.2.1 |
|---|---|---|---|---|
| Install from the AUR, until the build starts | `argh install --yes pamac-aur` | **953 ms** | 1.71 s (1.8x) | 1.80 s (1.9x) |
| Check for upgrades | `argh outdated` | **355 ms** | 985 ms (2.8x) | 668 ms (1.9x) |
| Upgrade, nothing new | `argh update --yes` | **362 ms** | 910 ms (2.5x) | 1.01 s (2.8x) |
| Package details | `argh info firefox` | **1.9 ms** | 330 ms (171x) | 164 ms (85x) |
| Search, with the AUR | `argh search wallpaperengine` | **351 ms** | 671 ms (1.9x) | 536 ms (1.5x) |
| Search and pick | `argh firefox` | **477 ms** | 732 ms (1.5x) | 680 ms (1.4x) |
| Install from the repositories, until pacman starts | `argh install --yes htop` | **23.1 ms** | 177 ms (7.7x) | 144 ms (6.2x) |
| List packages that aren't in a repository | `argh list --foreign` | **3.1 ms** | 155 ms (49x) | 160 ms (51x) |
| List installed packages | `argh list` | **1.9 ms** | 22.4 ms (12x) | 25.8 ms (13x) |
| List a package's files | `argh files bash` | **1.9 ms** | 22.0 ms (12x) | 24.5 ms (13x) |

Measured on 2026-12-26 on an i7-1355U with Linux 7.3.10, programs taking turns, 6 to 30 runs each. The upgrade was timed in an Arch container with three AUR packages. The [raw samples](../bench/2026-12-26.json) are in this repository, and `scripts/verify/argghh-verify bench` repeats the test.

## Why it is faster

- **It keeps an index of each repository database.** yay and paru unpack about 40 MB on every run. argghh does it once per database update, then maps the index into memory. An index is only used for the exact database file it was made from. The first search after an update has to build it, and takes about 0.06 seconds more.
- **It asks the AUR while it reads local files**, not afterwards.
- **It looks up dependencies one level at a time** in a single request, and downloads build files over the same connection meanwhile. yay opens a new connection for every package, once all dependencies are known.
- **It asks the AUR while pacman refreshes its databases**, so an upgrade with nothing to do takes no longer than `pacman -Syu`.

## Limits

Lists and package details are only this fast in English. In other languages argghh runs pacman, which prints translated text.

Without `--yes`, a repository install takes 0.15 seconds to reach the question, because argh asks pacman for the full list first.

Commands that need the AUR wait about a third of a second for its server, which no program can avoid. How much `argh outdated` gains depends on your packages: in a container with three AUR packages it was 1.6x over yay, not 3x.
