# Build files

Build files fetches PKGBUILDs from the AUR or from Arch's packaging repositories without building anything.

## Sub-features

- `get-clone` clones build folders into the current directory.
- `get-print` prints PKGBUILDs.
- `get-missing` names what could not be found.

## How to get to it (user POV)

- `argh -G <package>`, with `-f` to replace an existing folder.
- `argh -Gp <package>`.

## Driving it with argghh-verify

Preconditions: the baseline, and network access.

- **Print.** Run `verify read getpkgbuild`. Every case prints `ok`.
- **Clone.** In an empty folder, run `argh -G aur/paru linux`. Both `paru/PKGBUILD` and `linux/PKGBUILD` exist.
- **Missing.** Run `argh -G nosuchpackage`. It names the package and exits with 1.

## Gotchas

- A repository that isn't Arch's own can hold a package that Arch's GitLab doesn't have. argghh reports that. yay prints the login page.
- `-G` writes to the current folder. Run it somewhere disposable.
