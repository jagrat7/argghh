# argghh

An AUR helper written in [Blood](https://github.com/anomalyco/blood). It is a port of [yay](https://github.com/Jguer/yay) that keeps yay's commands and options, and answers most local questions in a few milliseconds.

> [!WARNING]
> Blood is pre-alpha, and argghh is new. It runs `pacman` through `sudo`. Read what it is about to do before you say yes.

## One question

yay asks about clean builds, diffs, make dependencies, proceeding, and then pacman asks again. argghh shows one plan and asks once:

```
AUR Explicit (1): paru-2.2.1-1
Sync Make Dependency (1): rust-1:1.100.1-1
Only needed to build, removed afterwards: rust
:: Build files of paru: first install
   (the PKGBUILD, or what changed since you last approved it)
:: Press Enter to continue:
```

Conflicts, replacements, PGP keys and unsupported architectures are on the same screen. Escape or Ctrl+C stops. Before installing, argghh reads the conflicts of the finished package as well. If one wasn't on the screen, pacman asks about it. If an install would remove a package, Enter stops it and you have to type `y`. Long diffs are summed up, and `d` shows them. In an upgrade, a number skips that package.

argghh asks something else only when it can't know the answer: which package you meant when you name something that several provide, which AUR package to trust for a dependency, or what to do about a conflict between repository packages. For yay's menus, set `yay.opt.review = "menus"` or run `argh --review menus --save`.

To upgrade from the repositories and remove packages without typing your password, run `argh setup` once. Installing something new and the AUR still ask for it. [What that changes](doc/password.md)

## Speed

An AUR install starts building about twice as soon as with yay. The build itself is the same work. Searches that include the AUR are about twice as fast, and package details and lists are instant.

Median times. The number in brackets is how many times longer the other program took.

| What | Command | argh | yay 13.0.0 | paru 2.2.1 |
|---|---|---|---|---|
| Install from the AUR, until the build starts | `argh install pamac-aur` | **945 ms** | 1.70 s (1.8x) | 1.79 s (1.9x) |
| Check for upgrades | `argh outdated` | **350 ms** | 1.04 s (3.0x) | 678 ms (1.9x) |
| Upgrade, nothing new | `argh update` | **397 ms** | 923 ms (2.3x) | 1.02 s (2.6x) |
| Package details | `argh info firefox` | **1.8 ms** | 332 ms (181x) | 160 ms (88x) |
| Search, with the AUR | `argh search wallpaperengine` | **369 ms** | 687 ms (1.9x) | 527 ms (1.4x) |
| Search and pick | `argh firefox` | **459 ms** | 706 ms (1.5x) | 673 ms (1.5x) |
| Install from the repositories, until pacman starts | `argh install --yes htop` | **22.6 ms** | 182 ms (8.0x) | 144 ms (6.4x) |
| List packages that aren't in a repository | `argh list --foreign` | **3.0 ms** | 155 ms (53x) | 158 ms (53x) |
| List installed packages | `argh list` | **2.0 ms** | 21.6 ms (11x) | 24.9 ms (13x) |
| List a package's files | `argh files bash` | **1.9 ms** | 22.0 ms (11x) | 25.6 ms (13x) |

Measured on 2026-12-24 on an i7-1355U with Linux 7.3.10, programs taking turns, 6 to 30 runs each. The upgrade was timed in an Arch container with three AUR packages. The [raw samples](bench/2026-12-24.json) are in this repository, and `scripts/verify/argghh-verify bench` repeats the test.

Why it is faster:

- **It keeps an index of each repository database.** yay and paru unpack about 40 MB on every run. argghh does it once per database update, then maps the index into memory. An index is only used for the exact database file it was made from. The first search after an update has to build it, and takes about 0.06 seconds more.
- **It asks the AUR while it reads local files**, not afterwards.
- **It looks up dependencies one level at a time** in a single request, and downloads build files over the same connection meanwhile. yay opens a new connection for every package, once all dependencies are known.
- **It asks the AUR while pacman refreshes its databases**, so an upgrade with nothing to do takes no longer than `pacman -Syu`.

Lists and package details are only this fast in English. In other languages argghh runs pacman, which prints translated text.

Without `--yes`, a repository install takes 0.16 seconds to reach the question, because argh asks pacman for the full list first.

Commands that need the AUR wait about a third of a second for its server, which no program can avoid. How much `argh outdated` gains depends on your packages: in a container with three AUR packages it was 1.6x over yay, not 3x.

## Install

You need an x86-64 Arch system, [Blood](https://github.com/anomalyco/blood#get-started) 0.0.22 and Clang.

```sh
sudo pacman -S --needed git base-devel clang
git clone https://github.com/jagrat7/argghh && cd argghh
make build
sudo make install   # the command is `argh`
```

## Use

| Command | What it does |
|---|---|
| `argh` | Upgrade everything |
| `argh <words>` | Search, then pick what to install |
| `argh install <package>` | Install from the repositories or the AUR |
| `argh remove <package>` | Remove a package, and dependencies nothing else needs |
| `argh purge <package>` | The same, and its system settings files |
| `argh update` | Upgrade everything |
| `argh outdated` | List upgrades |
| `argh search <words>` | Search |
| `argh info <package>` | Show details |
| `argh list` | List installed packages |
| `argh files <package>` | List a package's files |
| `argh owner <file>` | Show which package a file belongs to |
| `argh autoremove` | Remove dependencies nothing needs |
| `argh clean` | Delete old downloads |
| `argh build <folder>` | Build and install a local PKGBUILD |
| `argh source <package>` | Get the build files |
| `argh news` | Show Arch news |
| `argh stats` | Show statistics |
| `argh setup` | Upgrade from the repositories and remove packages without your password |

Common other words work as well, such as `uninstall`, `rm` or `delete` for `remove`, and `add` or `get` for `install`. `argh help <command>` shows a command's options. Add `--yes` to skip the question.

pacman's and yay's flags still work, so `argh -Syu` and `argh -S <package>` do what you expect. `argh help flags` lists them. To search for a word that is also a command, use `argh search`.

## Coming from yay

- Settings are in `~/.config/argh`. To keep yours, copy `config.json` and `init.lua` from `~/.config/yay`. Check `buildDir` in it, which may name yay's folder.
- Lua hooks still use the `yay` table. See [doc/lua.md](doc/lua.md).
- To keep track of `-git` packages, run `argh -Y --gendb` once.

What is different:

- One question instead of several, as described above. Make dependencies are removed after the build unless `removemake` is `no`. Only packages that the install brought in are removed. yay also removes older dependencies that nothing needs.
- Packages from your own PKGBUILD repositories are shown for approval too. With `-B`, every package a PKGBUILD makes is built; there is no menu to leave some out.
- `doubleconfirm` only has an effect with `review = "menus"`.
- An install stops when the AUR can't be reached. yay carries on, and can offer you a different package.
- What you approved is what gets built and installed. If build files, databases or installed packages change after your answer, argghh stops, or pacman asks. The same goes for a build that makes another version than its files say.
- When pacman fails or you tell it no, the install ends there. yay goes on with the packages that needed it.
- Control codes in a PKGBUILD are printed as `^[`, so they can't hide a line from you.
- Messages are in English only. yay's translations are not ported.
- `argh -B` never runs `git reset` in your folder. yay does, and that discards changes you haven't committed.
- The `rpc` setting has no effect. argghh always asks the AUR's RPC service, and never downloads the full package list to search it locally.
- Lua hooks have no coroutines, `setfenv` or `loadstring`.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

GPL-3.0, like yay, whose authors designed what this program does.
