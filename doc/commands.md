# Commands

| Command | What it does | Other names |
|---|---|---|
| `argh` | Upgrade everything | |
| `argh <words>` | Search, then pick what to install | |
| `argh install <package>` | Install from the repositories or the AUR, or a `.pkg.tar.zst` file | `add` `i` `get` |
| `argh remove <package>` | Remove a package, and dependencies nothing else needs | `uninstall` `rm` `delete` `del` `erase` |
| `argh purge <package>` | The same, and its system settings files | |
| `argh update` | Upgrade everything | `upgrade` `up` |
| `argh update <package>` | Upgrade only that package | `upgrade` `up` |
| `argh outdated` | List upgrades | `updates` |
| `argh search <words>` | Search by name and description | `find` |
| `argh info <package>` | Show details | `show` `view` `details` |
| `argh list` | List installed packages | `ls` `installed` |
| `argh files <package>` | List a package's files | `contents` |
| `argh owner <file>` | Show which package a file belongs to | `owns` |
| `argh autoremove` | Remove dependencies nothing needs | `prune` `orphans` |
| `argh clean` | Delete old downloads | `cleanup` `autoclean` |
| `argh build <folder>` | Build and install a local PKGBUILD | `make` |
| `argh source <package>` | Get the build files | `src` `pkgbuild` |
| `argh news` | Show Arch news | |
| `argh stats` | Show statistics | `statistics` |
| `argh config` | Print the settings in use | `settings` |

`argh help <command>` shows a command's options. Add `--yes` to skip the question.

To search for a word that is also a command, use `argh search`.

## Flags

pacman's and yay's flags still work, so `argh -Syu` and `argh -S <package>` do what you expect. `argh help flags` lists them.
