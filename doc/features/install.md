# Install and build

Install resolves everything a package needs, shows the build files for review, builds AUR packages with makepkg and installs the result with pacman.

## Sub-features

- `install-repo` installs repository packages and groups.
- `install-aur` clones, reviews, builds and installs, dependencies first.
- `install-local` builds a PKGBUILD in a folder.
- `install-one-question` shows the whole plan and asks once.
- `install-review` offers yay's clean and diff menus with `--review menus`.
- `install-offline` stops when the AUR can't be reached, and never offers another package instead.
- `install-failure` reports a failed build and installs nothing from it.
- `remove` shows everything that goes, asks once, and forgets the tracked commits.
- `setup` lets upgrades and removals of repository packages through without a password, and `setup --undo` stops that.

## How to get to it (user POV)

- `argh -S <package>`, with `--asdeps`, `--needed`, `-w` or `--rebuild`.
- `argh -B <folder>`, or `-Bi` to install it too.
- `argh -R <package>`.

## Driving it with argghh-verify

Preconditions: the baseline, network access, and podman for the container.

- **Compare the commands.** Run `verify install`. Every case prints `ok`, and `install.json` lists the `sudo pacman` and `makepkg` calls.
- **Answer the menus.** Run `verify menus`. Every case prints `ok`. `abort` and `diff-refuse` record no commands.
- **Count the questions.** Run `scripts/verify/container-test`. Every line with `takes one question` starts with `ok`. It counts prompts from argghh and pacman together.
- **Unannounced removals.** In the same run, the checks under `removals nobody mentioned` start with `ok`. They cover a repository replacement and a conflict that only shows up while packaging.
- **No password.** Run `scripts/verify/container-test password-steps`. It also tries to become root with the rule that `argh setup` writes.
- **Install for real.** Run `scripts/verify/container-test`. The last line says that all checks passed.

## Gotchas

- argghh never resets a folder given to `-B`. yay runs `git reset --hard` there. The container test has a check for it.
- A dependency with several providers asks a question first. Script an answer for it in `MENUS`, or the case stalls and fails.
